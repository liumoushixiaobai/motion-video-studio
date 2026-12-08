import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  History,
  Pin,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import type { StudioCheckpoint, StudioMarker } from '@core/types';

interface AiPinSidebarProps {
  projectDir: string;
  markers: StudioMarker[];
  selectedMarkerId: string | null;
  checkpoints: StudioCheckpoint[];
  onSelectMarker: (marker: StudioMarker) => void;
  onUpdateMarker: (id: string, patch: { note?: string; status?: 'open' | 'resolved' }) => void;
  onDeleteMarker: (id: string) => void;
  onCreateCheckpoint: (label: string) => Promise<void>;
  onRestoreCheckpoint: (id: string) => Promise<void>;
}

function formatMarkerPrompt(projectDir: string, markers: StudioMarker[]): string {
  const header = `[AI 画面点选精准微调]\n工程目录: ${projectDir}\n分镜文件: ${projectDir}/storyboard.json\n共 ${markers.length} 条画面标注：\n`;
  const items = markers.map((m) => {
    const badge = `#${String(m.number).padStart(2, '0')}`;
    const coord =
      m.tool === 'box' && m.w && m.h
        ? `box(x=${m.x.toFixed(3)}, y=${m.y.toFixed(3)}, w=${m.w.toFixed(3)}, h=${m.h.toFixed(3)})`
        : `${m.tool}(x=${m.x.toFixed(3)}, y=${m.y.toFixed(3)})`;
    return [
      `\n### ${badge} [${m.sceneId}] ${m.sceneTitle || m.sceneType || ''}`,
      `- 时间点: globalT=${m.globalT.toFixed(2)}s / localT=${m.localT.toFixed(2)}s`,
      `- 命中组件 (data-ui-id): ${m.componentHint || '(stage)'}`,
      `- 标注区域: ${coord}`,
      m.screenshotAbs ? `- 标注截图: ${m.screenshotAbs}` : '',
      `- 修改需求: ${m.note}`,
    ]
      .filter(Boolean)
      .join('\n');
  });
  return `${header}${items.join('\n')}\n\n请只针对以上标注精确修改对应分镜参数或自定义组件代码，修改后保持 60fps 确定性渲染。`;
}

export function AiPinSidebar({
  projectDir,
  markers,
  selectedMarkerId,
  checkpoints,
  onSelectMarker,
  onUpdateMarker,
  onDeleteMarker,
  onCreateCheckpoint,
  onRestoreCheckpoint,
}: AiPinSidebarProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cpLabel, setCpLabel] = useState('');
  const [savingCp, setSavingCp] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  const openMarkers = markers.filter((m) => m.status === 'open');

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      // Fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedId(key);
      setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1800);
    }
  };

  const handleSaveCheckpoint = async () => {
    if (savingCp) return;
    setSavingCp(true);
    try {
      await onCreateCheckpoint(cpLabel.trim());
      setCpLabel('');
    } finally {
      setSavingCp(false);
    }
  };

  const handleRestore = async (id: string) => {
    setRestoringId(id);
    try {
      await onRestoreCheckpoint(id);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <aside className="w-[338px] shrink-0 bg-white border-l border-black/[0.08] flex flex-col min-h-0 select-none">
      {/* Top section: AI Pin Markers */}
      <div className="flex-1 flex flex-col min-h-0 border-b border-black/[0.08]">
        <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-black/[0.06]">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1D1D1F]">
            <Pin className="w-3.5 h-3.5 text-[#FF3B30]" />
            <span>AI 精准微调</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] text-[10px] font-mono font-semibold">
              {openMarkers.length}
            </span>
          </div>

          {openMarkers.length > 0 && (
            <button
              type="button"
              onClick={() => void copyText(formatMarkerPrompt(projectDir, openMarkers), 'all')}
              className="h-6 px-2.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
            >
              {copiedId === 'all' ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>已复制</span>
                </>
              ) : (
                <>
                  <ClipboardCopy className="w-3 h-3" />
                  <span>复制全部给 Agent</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#F5F5F7]/45">
          {markers.length === 0 ? (
            <div className="rounded-[14px] bg-white border border-dashed border-black/[0.12] p-5 text-center space-y-1.5">
              <div className="w-8 h-8 rounded-full bg-[#FF3B30]/10 text-[#FF3B30] flex items-center justify-center mx-auto">
                <Pin className="w-4 h-4" />
              </div>
              <div className="text-[12px] font-semibold text-[#1D1D1F]">
                在中间画布点选 / 框选即可标注
              </div>
              <div className="text-[11px] text-[#86868B] leading-relaxed">
                自动截取带红框标注 PNG 至 .studio/markers/，并锁定 sceneId、localT 与组件 data-ui-id。
              </div>
            </div>
          ) : (
            markers.map((m) => {
              const isSelected = m.id === selectedMarkerId;
              const isResolved = m.status === 'resolved';
              const badge = `#${String(m.number).padStart(2, '0')}`;
              const thumbUrl = m.screenshotAbs
                ? `/api/file?path=${encodeURIComponent(m.screenshotAbs)}`
                : null;

              return (
                <div
                  key={m.id}
                  onClick={() => onSelectMarker(m)}
                  className={`rounded-[14px] bg-white border p-2.5 space-y-2 transition cursor-pointer ${
                    isSelected
                      ? 'border-[#0071E3] shadow-sm'
                      : 'border-black/[0.08] hover:border-black/[0.16]'
                  } ${isResolved ? 'opacity-65' : ''}`}
                >
                  {/* Card header */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-white text-[10px] font-mono font-bold shrink-0 ${
                          isResolved ? 'bg-[#34C759]' : 'bg-[#FF3B30]'
                        }`}
                      >
                        {badge}
                      </span>
                      <span className="text-[11px] font-semibold text-[#1D1D1F] truncate">
                        {m.sceneId} · {m.localT.toFixed(2)}s
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateMarker(m.id, { status: isResolved ? 'open' : 'resolved' })
                        }
                        title={isResolved ? '标记为待处理' : '标记为已解决'}
                        className={`p-1 rounded-md transition cursor-pointer ${
                          isResolved
                            ? 'text-[#34C759] bg-[#34C759]/10'
                            : 'text-[#86868B] hover:text-[#34C759] hover:bg-[#34C759]/10'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMarker(m.id)}
                        title="删除标注"
                        className="p-1 rounded-md text-[#86868B] hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail + Component Hint */}
                  <div className="flex gap-2.5">
                    {thumbUrl && (
                      <div className="w-16 h-24 rounded-[9px] overflow-hidden border border-black/[0.08] bg-[#F5F5F7] shrink-0">
                        <img
                          src={thumbUrl}
                          alt={badge}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                      <div className="flex flex-wrap gap-1">
                        {m.componentHint && (
                          <span className="px-1.5 py-0.5 rounded-md bg-[#F5F5F7] text-[#6E6E73] text-[10px] font-mono truncate max-w-full">
                            {m.componentHint}
                          </span>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={m.note}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => onUpdateMarker(m.id, { note: e.target.value })}
                        className="w-full px-2 py-1 rounded-[8px] bg-[#F5F5F7] border border-black/[0.06] text-[11px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3] resize-none leading-snug"
                      />
                    </div>
                  </div>

                  {/* Copy to Agent Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void copyText(formatMarkerPrompt(projectDir, [m]), m.id);
                    }}
                    className="w-full h-7 rounded-[9px] bg-[#E8E8ED]/90 hover:bg-[#DFDFE6] text-[#1D1D1F] text-[11px] font-medium flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedId === m.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#34C759]" />
                        <span className="text-[#1D8F3A]">已复制微调指令</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-3.5 h-3.5 text-[#0071E3]" />
                        <span>复制给 Agent</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom section: Linear Checkpoints */}
      <div className="h-[224px] shrink-0 flex flex-col bg-white">
        <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-black/[0.06]">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1D1D1F]">
            <History className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>Checkpoints 版本快照</span>
          </div>
          <span className="text-[10px] font-mono text-[#86868B]">{checkpoints.length} 个</span>
        </div>

        <div className="px-3 py-2 border-b border-black/[0.06] flex items-center gap-1.5">
          <input
            type="text"
            value={cpLabel}
            onChange={(e) => setCpLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleSaveCheckpoint();
            }}
            placeholder="快照备注（如：调整开场节奏前）"
            className="flex-1 h-7 px-2.5 rounded-[8px] bg-[#F5F5F7] border border-black/[0.07] text-[11px] text-[#1D1D1F] placeholder:text-[#86868B] focus:bg-white focus:outline-none focus:border-[#0071E3]"
          />
          <button
            type="button"
            disabled={savingCp}
            onClick={() => void handleSaveCheckpoint()}
            className="h-7 px-2.5 rounded-[8px] bg-[#0071E3] hover:bg-[#0077ED] text-white text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3 h-3" />
            <span>保存快照</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {checkpoints.length === 0 ? (
            <div className="text-[11px] text-[#86868B] text-center py-6">
              暂无历史快照 · 随时保存并一键回滚 storyboard.json
            </div>
          ) : (
            checkpoints.map((cp) => (
              <div
                key={cp.id}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[10px] hover:bg-[#F5F5F7] transition"
              >
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-[#1D1D1F] truncate">{cp.label}</div>
                  <div className="text-[10px] text-[#86868B] tabular-nums">
                    {new Date(cp.createdAt).toLocaleTimeString('zh-CN', { hour12: false })} ·{' '}
                    {cp.sceneCount} 镜 · {cp.durationSec.toFixed(1)}s
                  </div>
                </div>
                <button
                  type="button"
                  disabled={restoringId === cp.id}
                  onClick={() => void handleRestore(cp.id)}
                  className="h-6 px-2 rounded-full bg-[#E8E8ED] hover:bg-[#DFDFE6] text-[#1D1D1F] text-[10px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>{restoringId === cp.id ? '恢复中' : '一键回滚'}</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
