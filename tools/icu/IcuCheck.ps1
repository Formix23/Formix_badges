# FORMIX Badges – spuštění vzorů přes skutečný ICU regex engine (Windows icu.dll, C API uregex_*).
# Vstup/výstup připravuje tools/icu-check.mjs. Jen čte soubory, nic neinstaluje, nic neodesílá.
param(
  [Parameter(Mandatory = $true)][string]$In,
  [Parameter(Mandatory = $true)][string]$Out
)
$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;

public static class FormixIcu {
  [DllImport("icu.dll", CallingConvention = CallingConvention.Cdecl)]
  static extern IntPtr uregex_open(IntPtr pattern, int len, uint flags, IntPtr parseError, ref int status);
  [DllImport("icu.dll", CallingConvention = CallingConvention.Cdecl)]
  static extern void uregex_setText(IntPtr re, IntPtr text, int len, ref int status);
  [DllImport("icu.dll", CallingConvention = CallingConvention.Cdecl)]
  static extern sbyte uregex_findNext(IntPtr re, ref int status);
  [DllImport("icu.dll", CallingConvention = CallingConvention.Cdecl)]
  static extern void uregex_close(IntPtr re);
  [DllImport("icu.dll", CallingConvention = CallingConvention.Cdecl)]
  static extern IntPtr u_errorName(int code);
  [DllImport("icu.dll", CallingConvention = CallingConvention.Cdecl)]
  static extern void u_getVersion(IntPtr versionArray);

  static string Unescape(string s) {
    var sb = new StringBuilder(s.Length);
    for (int i = 0; i < s.Length; i++) {
      char c = s[i];
      if (c == '\\' && i + 1 < s.Length) {
        char n = s[++i];
        if (n == 'n') sb.Append('\n'); else if (n == 'r') sb.Append('\r'); else sb.Append(n);
      } else sb.Append(c);
    }
    return sb.ToString();
  }

  static string Err(int code) { return Marshal.PtrToStringAnsi(u_errorName(code)); }

  public static string Version() {
    IntPtr v = Marshal.AllocHGlobal(4);
    try { u_getVersion(v); return Marshal.ReadByte(v, 0) + "." + Marshal.ReadByte(v, 1) + "." + Marshal.ReadByte(v, 2); }
    finally { Marshal.FreeHGlobal(v); }
  }

  public static void Run(string inPath, string outPath) {
    var lines = File.ReadAllLines(inPath, new UTF8Encoding(false));
    int pos = 0;
    int np = int.Parse(lines[pos++]);
    var res = new IntPtr[np];
    var outp = new StringBuilder();
    outp.Append("V " + Version() + "\n");
    IntPtr pe = Marshal.AllocHGlobal(256);
    IntPtr empty = Marshal.AllocHGlobal(4); Marshal.WriteInt32(empty, 0);
    for (int i = 0; i < np; i++) {
      string p = Unescape(lines[pos++]);
      IntPtr buf = Marshal.StringToHGlobalUni(p);
      int st = 0;
      // Nuvio: Pattern.compile(pattern) bez příznaků – příznaky jsou jen inline ve vzoru.
      res[i] = uregex_open(buf, p.Length, 0, pe, ref st);
      Marshal.FreeHGlobal(buf);
      if (st > 0) { outp.Append("C " + i + " ERR " + Err(st) + "\n"); res[i] = IntPtr.Zero; }
      else outp.Append("C " + i + " OK\n");
    }
    int row = 0;
    while (pos < lines.Length) {
      if (lines[pos].Length == 0) { pos++; continue; }
      int k = int.Parse(lines[pos++].Substring(2));
      var matched = new bool[np];
      for (int j = 0; j < k; j++) {
        string t = Unescape(lines[pos++]);
        IntPtr tb = Marshal.StringToHGlobalUni(t);
        try {
          for (int f = 0; f < np; f++) {
            if (matched[f] || res[f] == IntPtr.Zero) continue;
            int st = 0;
            uregex_setText(res[f], tb, t.Length, ref st);
            if (st > 0) { outp.Append("E " + row + " " + f + " " + Err(st) + "\n"); continue; }
            sbyte m = uregex_findNext(res[f], ref st);
            if (st > 0) { outp.Append("E " + row + " " + f + " " + Err(st) + "\n"); continue; }
            if (m != 0) matched[f] = true;
          }
          // text musí žít, dokud jej regex drží – odpojit před uvolněním
          for (int f = 0; f < np; f++) if (res[f] != IntPtr.Zero) { int st = 0; uregex_setText(res[f], empty, 0, ref st); }
        } finally { Marshal.FreeHGlobal(tb); }
      }
      var ids = new List<string>();
      for (int f = 0; f < np; f++) if (matched[f]) ids.Add(f.ToString());
      outp.Append("R " + row + " " + string.Join(",", ids.ToArray()) + "\n");
      row++;
    }
    Marshal.FreeHGlobal(pe); Marshal.FreeHGlobal(empty);
    foreach (var r in res) if (r != IntPtr.Zero) uregex_close(r);
    File.WriteAllText(outPath, outp.ToString(), new UTF8Encoding(false));
  }
}
'@

[FormixIcu]::Run($In, $Out)
