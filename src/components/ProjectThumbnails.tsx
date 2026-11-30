import React from 'react';

interface ThumbnailProps {
  projectId: string;
}

export const ProjectThumbnail: React.FC<ThumbnailProps> = ({ projectId }) => {
  switch (projectId) {
    case 'meowcall':
      return (
        <div className="relative w-full h-40 rounded-lg bg-[#222226] border border-[#3A3A42] overflow-hidden p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#8C8C96]">
            <span>11,000+ Guilds · Auto-Sharded</span>
            <span className="text-[var(--accent)] tabular-nums">20,000+ DAU</span>
          </div>

          <div className="grid grid-cols-12 gap-2.5 items-center my-auto">
            <div className="col-span-7 space-y-1.5">
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#2A2A2F] border border-[#3A3A42]">
                <span className="font-mono text-[10px] text-[#F4F4F6]">/call-relay</span>
                <span className="font-mono text-[9.5px] text-[var(--accent)]">PAIRED</span>
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded bg-[#2A2A2F] border border-[#3A3A42]">
                <span className="font-mono text-[10px] text-[#B4B4BE]">WEBHOOK /voice</span>
                <span className="font-mono text-[9.5px] text-[#8C8C96]">ASYNC</span>
              </div>
            </div>

            <div className="col-span-5 h-16 rounded bg-[#2A2A2F] border border-[#3A3A42] p-2 flex flex-col justify-between">
              <span className="font-mono text-[9px] text-[#8C8C96]">Match Queue</span>
              <svg viewBox="0 0 80 26" className="w-full h-7 overflow-visible">
                <path
                  d="M 2 20 L 18 14 L 30 17 L 46 7 L 60 11 L 78 3"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="78" cy="3" r="2.2" fill="var(--accent)" />
              </svg>
            </div>
          </div>
        </div>
      );

    case 'logsage':
      return (
        <div className="relative w-full h-40 rounded-lg bg-[#222226] border border-[#3A3A42] overflow-hidden p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#8C8C96]">
            <span className="tabular-nums">50,000+ lines/batch</span>
            <span className="text-[var(--accent)]">DBSCAN + RAG</span>
          </div>

          <div className="flex items-end justify-between gap-4 my-auto">
            <div className="flex items-end gap-1.5 h-16 flex-1">
              {[28, 46, 38, 92, 68, 84, 34, 58].map((height, idx) => (
                <div
                  key={idx}
                  style={{ height: `${height}%` }}
                  className={`flex-1 rounded-t-sm ${
                    idx === 3 || idx === 5
                      ? 'bg-[var(--accent)]/85'
                      : 'bg-[#3A3A42]'
                  }`}
                />
              ))}
            </div>

            <svg viewBox="0 0 96 64" className="w-24 h-16 shrink-0">
              <circle cx="26" cy="20" r="10" fill="none" stroke="#4C4C56" strokeDasharray="2 2" />
              <circle cx="68" cy="38" r="14" fill="none" stroke="var(--accent)" strokeDasharray="2 2" />
              <circle cx="24" cy="18" r="2.5" fill="#B4B4BE" />
              <circle cx="29" cy="23" r="2.5" fill="#B4B4BE" />
              <circle cx="64" cy="35" r="3" fill="var(--accent)" />
              <circle cx="72" cy="40" r="3" fill="var(--accent)" />
              <circle cx="67" cy="43" r="2.5" fill="#F4F4F6" />
            </svg>
          </div>
        </div>
      );

    case 'medchain':
      return (
        <div className="relative w-full h-40 rounded-lg bg-[#222226] border border-[#3A3A42] overflow-hidden p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#8C8C96]">
            <span>Solidity · IPFS + MongoDB</span>
            <span className="text-[var(--accent)]">ethers.verify</span>
          </div>

          <div className="grid grid-cols-12 gap-3 items-center my-auto font-mono text-[9.5px]">
            <div className="col-span-6 space-y-1.5">
              <div className="px-2.5 py-1.5 rounded bg-[#2A2A2F] border border-[#3A3A42] text-[#F4F4F6] flex justify-between">
                <span>grantAccess()</span>
                <span className="text-[var(--accent)]">ON-CHAIN</span>
              </div>
              <div className="px-2.5 py-1.5 rounded bg-[#2A2A2F] border border-[#3A3A42] text-[#B4B4BE] flex justify-between">
                <span>Pinata IPFS</span>
                <span className="text-[#8C8C96]">MIRROR</span>
              </div>
            </div>

            <div className="col-span-6 space-y-1.5 p-2 rounded bg-[#2A2A2F] border border-[#3A3A42]">
              <div className="flex justify-between text-[#B4B4BE]">
                <span>Patient</span>
                <span className="text-[var(--accent)]">OWNER</span>
              </div>
              <div className="flex justify-between text-[#B4B4BE]">
                <span>Doctor</span>
                <span className="text-[#F4F4F6]">SCOPED</span>
              </div>
              <div className="flex justify-between text-[#B4B4BE]">
                <span>Hospital</span>
                <span className="text-[#8C8C96]">AUDIT</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'webemu-8086':
    default:
      return (
        <div className="relative w-full h-40 rounded-lg bg-[#222226] border border-[#3A3A42] overflow-hidden p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[#8C8C96]">
            <span className="tabular-nums">Intel 8086 · CS:0100 IP:001A</span>
            <span className="text-[var(--accent)] tabular-nums">ZF=0 CF=1</span>
          </div>

          <div className="grid grid-cols-12 gap-2.5 my-auto font-mono text-[10px]">
            <div className="col-span-7 grid grid-cols-2 gap-1.5">
              {[
                ['AX', '0x4F2A'],
                ['BX', '0x001C'],
                ['CX', '0x0008'],
                ['DX', '0xFF01'],
              ].map(([reg, val]) => (
                <div
                  key={reg}
                  className="flex items-center justify-between px-2 py-1 rounded bg-[#2A2A2F] border border-[#3A3A42]"
                >
                  <span className="text-[#8C8C96]">{reg}</span>
                  <span className="text-[#F4F4F6] tabular-nums">{val}</span>
                </div>
              ))}
            </div>

            <div className="col-span-5 rounded bg-[#2A2A2F] border border-[#3A3A42] p-2 flex flex-col justify-center space-y-1 text-[9.5px]">
              <div className="text-[#8C8C96]">MOV AX, [SI]</div>
              <div className="text-[var(--accent)] font-medium">&gt; ADD AX, BX</div>
              <div className="text-[#8C8C96]">JNZ 0x0108</div>
            </div>
          </div>
        </div>
      );
  }
};
