import React, { useMemo } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Layers,
  Plus,
  SlidersHorizontal,
  Trash2,
  Volume2,
} from 'lucide-react';
import { BACKDROP_CATALOG, SCENE_CATALOG } from '@kit/registry';
import type {
  CompiledScene,
  LocalSfxCue,
  SceneFieldDef,
  StoryboardScene,
  ThemeRole,
  TransitionType,
  UiStyleItem,
} from '@core/types';

interface SceneInspectorSidebarProps {
  scenes: CompiledScene[];
  selectedSceneId: string | null;
  bpm: number;
  uiStyles: UiStyleItem[];
  onSelectScene: (sceneId: string, jumpToStart?: boolean) => void;
  onOpenAddScene: () => void;
  onMoveScene: (sceneId: string, dir: -1 | 1) => void;
  onDuplicateScene: (sceneId: string) => void;
  onDeleteScene: (sceneId: string) => void;
  onUpdateScene: (sceneId: string, updater: (scene: StoryboardScene) => StoryboardScene) => void;
}

const TRANSITIONS: Array<{ value: TransitionType; label: string }> = [
  { value: 'cut', label: '硬切 Cut' },
  { value: 'flash-cut', label: '闪白重拍 Flash Cut' },
  { value: 'zoom-punch', label: '镜头冲拳 Zoom Punch' },
  { value: 'zoom-through', label: '空间穿透 Zoom Through' },
  { value: 'whip-pan-up', label: '向上甩镜 Whip Pan Up' },
  { value: 'whip-pan-down', label: '重力下砸 Whip Pan Down' },
  { value: 'whip-pan-left', label: '向左甩镜 Whip Pan Left' },
  { value: 'whip-pan-right', label: '向右甩镜 Whip Pan Right' },
  { value: 'diagonal-slash', label: '斜切刀光 Diagonal Slash' },
  { value: 'split-curtain-v', label: '左右对开巨门 Split Curtain V' },
  { value: 'split-curtain-h', label: '上下巨幕撕裂 Split Curtain H' },
  { value: 'spin-whip', label: '旋转甩镜 Spin Whip' },
  { value: 'perspective-flip', label: '3D 巨碑翻转 Perspective Flip' },
  { value: 'shutter-blinds', label: '五叶百叶窗 Shutter Blinds' },
  { value: 'fade-blur', label: '柔焦淡入 Fade Blur' },
  { value: 'iris-wipe', label: '虹膜扩散 Iris Wipe' },
];

const SFX_ROLES = [
  { value: 'whoosh', label: 'Whoosh 划过' },
  { value: 'pop', label: 'Pop 弹出' },
  { value: 'impact', label: 'Impact 重击' },
  { value: 'click', label: 'Click 点击' },
  { value: 'data', label: 'Data 数据' },
];

const ROLE_OPTIONS: Array<{ value: ThemeRole; label: string }> = [
  { value: 'primary', label: 'Primary 主视觉' },
  { value: 'accent', label: 'Accent 高潮' },
  { value: 'secondary', label: 'Secondary 辅助' },
];

export function SceneInspectorSidebar({
  scenes,
  selectedSceneId,
  bpm,
  uiStyles,
  onSelectScene,
  onOpenAddScene,
  onMoveScene,
  onDuplicateScene,
  onDeleteScene,
  onUpdateScene,
}: SceneInspectorSidebarProps) {
  const activeCompiled = useMemo(
    () => scenes.find((s) => s.id === selectedSceneId) ?? scenes[0] ?? null,
    [scenes, selectedSceneId]
  );

  const catalogEntry = useMemo(() => {
    if (!activeCompiled) return null;
    return SCENE_CATALOG.find((c: any) => c.type === activeCompiled.type) ?? null;
  }, [activeCompiled]);

  const fields: SceneFieldDef[] = useMemo(() => {
    if (catalogEntry && Array.isArray((catalogEntry as any).fields)) {
      return (catalogEntry as any).fields as SceneFieldDef[];
    }
    // Generic inferred fields for custom scenes
    if (!activeCompiled?.props) return [];
    return Object.entries(activeCompiled.props).map(([key, val]) => {
      let type: SceneFieldDef['type'] = 'text';
      if (typeof val === 'number') type = 'number';
      else if (typeof val === 'boolean') type = 'boolean';
      else if (typeof val === 'object' && val !== null) type = 'json';
      else if (typeof val === 'string' && val.length > 42) type = 'textarea';
      return { key, label: key, type };
    });
  }, [catalogEntry, activeCompiled]);

  const uiStylesByCategory = useMemo(() => {
    const map = new Map<string, UiStyleItem[]>();
    for (const s of uiStyles) {
      const cat = s.category || '其他';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(s);
    }
    return Array.from(map.entries());
  }, [uiStyles]);

  const updateProp = (key: string, value: unknown) => {
    if (!activeCompiled) return;
    onUpdateScene(activeCompiled.id, (raw) => ({
      ...raw,
      props: { ...(raw.props || {}), [key]: value },
    }));
  };

  const updateLocalSfx = (nextCues: LocalSfxCue[]) => {
    if (!activeCompiled) return;
    onUpdateScene(activeCompiled.id, (raw) => ({
      ...raw,
      localSfx: nextCues,
    }));
  };

  return (
    <aside className="w-[324px] shrink-0 bg-white border-r border-black/[0.08] flex flex-col min-h-0 select-none">
      {/* Top half: Scene List */}
      <div className="flex flex-col border-b border-black/[0.08] max-h-[42%] min-h-[190px]">
        <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-black/[0.06]">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1D1D1F]">
            <Layers className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>分镜列表</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[#F5F5F7] text-[#6E6E73] text-[10px] font-mono">
              {scenes.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenAddScene}
            className="h-6 px-2.5 rounded-full bg-[#0071E3]/10 hover:bg-[#0071E3]/16 text-[#0071E3] text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition"
          >
            <Plus className="w-3 h-3" />
            <span>添加</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {scenes.map((scene, idx) => {
            const isSelected = activeCompiled?.id === scene.id;
            const timingTag =
              scene.timing.mode === 'beats'
                ? `${scene.timing.count}拍 · ${scene.durationSec.toFixed(1)}s`
                : `${scene.durationSec.toFixed(1)}s`;

            return (
              <div
                key={scene.id}
                onClick={() => onSelectScene(scene.id, true)}
                className={`group rounded-[11px] px-2.5 py-2 transition cursor-pointer border ${
                  isSelected
                    ? 'bg-[#0071E3]/[0.08] border-[#0071E3]/30'
                    : 'bg-white hover:bg-[#F5F5F7] border-transparent'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-md text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#0071E3] text-white'
                          : 'bg-[#E8E8ED] text-[#6E6E73]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold text-[#1D1D1F] truncate">
                        {scene.title}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-[#86868B] mt-0.5 whitespace-nowrap overflow-hidden">
                        <span className="font-mono truncate">{scene.type}</span>
                        <span className="shrink-0">·</span>
                        <span className="tabular-nums text-[#6E6E73] shrink-0">{timingTag}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick actions on hover/selected */}
                  <div
                    className={`flex items-center gap-0.5 shrink-0 ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    } transition`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveScene(scene.id, -1)}
                      className="p-1 rounded-md hover:bg-black/[0.06] text-[#6E6E73] disabled:opacity-30 cursor-pointer"
                      title="上移"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === scenes.length - 1}
                      onClick={() => onMoveScene(scene.id, 1)}
                      className="p-1 rounded-md hover:bg-black/[0.06] text-[#6E6E73] disabled:opacity-30 cursor-pointer"
                      title="下移"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateScene(scene.id)}
                      className="p-1 rounded-md hover:bg-black/[0.06] text-[#6E6E73] cursor-pointer"
                      title="复制分镜"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={scenes.length <= 1}
                      onClick={() => onDeleteScene(scene.id)}
                      className="p-1 rounded-md hover:bg-[#FF3B30]/10 text-[#86868B] hover:text-[#FF3B30] disabled:opacity-30 cursor-pointer"
                      title="删除分镜"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom half: Live Parameter Inspector */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-black/[0.06]">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#1D1D1F]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0071E3]" />
            <span>分镜参数</span>
          </div>
          {activeCompiled && (
            <span className="text-[10px] font-mono text-[#86868B]">{activeCompiled.id}</span>
          )}
        </div>

        {activeCompiled ? (
          <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
            {/* Core Scene Controls */}
            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">分镜名称</label>
                <input
                  type="text"
                  value={activeCompiled.raw.title ?? activeCompiled.title}
                  onChange={(e) =>
                    onUpdateScene(activeCompiled.id, (raw) => ({ ...raw, title: e.target.value }))
                  }
                  className="w-full h-8 px-2.5 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[12px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                />
              </div>

              {/* Theme Role */}
              <div>
                <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                  视觉角色 (Theme Role)
                </label>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-[10px] bg-[#F5F5F7] border border-black/[0.06]">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        onUpdateScene(activeCompiled.id, (raw) => ({
                          ...raw,
                          themeRole: opt.value,
                        }))
                      }
                      className={`py-1 rounded-[8px] text-[11px] font-medium transition cursor-pointer ${
                        activeCompiled.themeRole === opt.value
                          ? 'bg-white text-[#0071E3] shadow-xs'
                          : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {opt.value}
                    </button>
                  ))}
                </div>
              </div>

              {/* Per-Scene 156 Skin Override */}
              <div>
                <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                  单镜视觉皮肤覆盖 ({uiStyles.length} 套)
                </label>
                <select
                  value={activeCompiled.uiStyleIdOverride || ''}
                  onChange={(e) =>
                    onUpdateScene(activeCompiled.id, (raw) => ({
                      ...raw,
                      uiStyleId: e.target.value || undefined,
                    }))
                  }
                  className="w-full h-8 px-2 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[11px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                >
                  <option value="">跟随全片 Style Kit</option>
                  {uiStylesByCategory.map(([cat, list]) => (
                    <optgroup key={cat} label={`${cat} (${list.length})`}>
                      {list.map((skin) => (
                        <option key={skin.id} value={skin.id}>
                          {skin.name} {skin.uiArchetype ? `[${skin.uiArchetype}]` : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* L0 Backdrop & Transition */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                    L0 动效底板
                  </label>
                  <select
                    value={activeCompiled.l0Backdrop || ''}
                    onChange={(e) =>
                      onUpdateScene(activeCompiled.id, (raw) => ({
                        ...raw,
                        l0Backdrop: e.target.value || undefined,
                      }))
                    }
                    className="w-full h-8 px-2 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[11px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                  >
                    <option value="">纯色背景</option>
                    {BACKDROP_CATALOG.map((b: any) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                    入场转场
                  </label>
                  <select
                    value={activeCompiled.transitionIn.type}
                    onChange={(e) =>
                      onUpdateScene(activeCompiled.id, (raw) => ({
                        ...raw,
                        transition: { type: e.target.value as TransitionType },
                      }))
                    }
                    className="w-full h-8 px-2 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[11px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                  >
                    {TRANSITIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Timing Control */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                    时长模式
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-0.5 rounded-[9px] bg-[#F5F5F7] border border-black/[0.06]">
                    <button
                      type="button"
                      onClick={() => {
                        const beats = Math.max(1, Math.round((activeCompiled.durationSec * bpm) / 60));
                        onUpdateScene(activeCompiled.id, (raw) => ({
                          ...raw,
                          timing: { mode: 'beats', count: beats },
                        }));
                      }}
                      className={`py-1 rounded-[7px] text-[11px] font-medium cursor-pointer ${
                        activeCompiled.timing.mode === 'beats'
                          ? 'bg-white text-[#0071E3] shadow-xs'
                          : 'text-[#6E6E73]'
                      }`}
                    >
                      按节拍
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateScene(activeCompiled.id, (raw) => ({
                          ...raw,
                          timing: {
                            mode: 'seconds',
                            duration: Number(activeCompiled.durationSec.toFixed(2)),
                          },
                        }))
                      }
                      className={`py-1 rounded-[7px] text-[11px] font-medium cursor-pointer ${
                        activeCompiled.timing.mode === 'seconds'
                          ? 'bg-white text-[#0071E3] shadow-xs'
                          : 'text-[#6E6E73]'
                      }`}
                    >
                      按秒数
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                    {activeCompiled.timing.mode === 'beats' ? '拍数 (Beats)' : '秒数 (Sec)'}
                  </label>
                  <input
                    type="number"
                    step={activeCompiled.timing.mode === 'beats' ? 0.5 : 0.1}
                    min={activeCompiled.timing.mode === 'beats' ? 0.5 : 0.3}
                    value={
                      activeCompiled.timing.mode === 'beats'
                        ? activeCompiled.timing.count
                        : Number(activeCompiled.durationSec.toFixed(2))
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isFinite(val) || val <= 0) return;
                      onUpdateScene(activeCompiled.id, (raw) => ({
                        ...raw,
                        timing:
                          activeCompiled.timing.mode === 'beats'
                            ? { mode: 'beats', count: val }
                            : { mode: 'seconds', duration: val },
                      }));
                    }}
                    className="w-full h-8 px-2.5 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[12px] font-mono text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Kit Fields */}
            {fields.length > 0 && (
              <div className="pt-3 border-t border-black/[0.06] space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">
                  内容参数 ({activeCompiled.type})
                </div>

                {fields.map((field) => {
                  const val = activeCompiled.props?.[field.key];
                  if (field.type === 'boolean') {
                    return (
                      <label
                        key={field.key}
                        className="flex items-center justify-between py-1 cursor-pointer"
                      >
                        <span className="text-[12px] text-[#1D1D1F]">{field.label}</span>
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) => updateProp(field.key, e.target.checked)}
                          className="w-4 h-4 accent-[#0071E3] rounded"
                        />
                      </label>
                    );
                  }

                  if (field.type === 'select' && Array.isArray(field.options)) {
                    return (
                      <div key={field.key}>
                        <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                          {field.label}
                        </label>
                        <select
                          value={String(val ?? '')}
                          onChange={(e) => updateProp(field.key, e.target.value)}
                          className="w-full h-8 px-2.5 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[12px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                        >
                          {field.options.map((opt) => {
                            const oVal = typeof opt === 'string' ? opt : opt.value;
                            const oLabel = typeof opt === 'string' ? opt : opt.label;
                            return (
                              <option key={oVal} value={oVal}>
                                {oLabel}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    );
                  }

                  if (field.type === 'number') {
                    return (
                      <div key={field.key}>
                        <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                          {field.label}
                        </label>
                        <input
                          type="number"
                          min={field.min}
                          max={field.max}
                          step={field.step ?? 1}
                          value={typeof val === 'number' ? val : Number(val) || 0}
                          onChange={(e) => updateProp(field.key, Number(e.target.value))}
                          className="w-full h-8 px-2.5 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[12px] font-mono text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'color') {
                    return (
                      <div key={field.key} className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-medium text-[#6E6E73]">{field.label}</label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={typeof val === 'string' && val.startsWith('#') ? val : '#0071E3'}
                            onChange={(e) => updateProp(field.key, e.target.value)}
                            className="w-7 h-7 rounded-md border border-black/10 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={String(val ?? '')}
                            onChange={(e) => updateProp(field.key, e.target.value)}
                            className="w-24 h-7 px-2 rounded-md bg-[#F5F5F7] border border-black/[0.07] text-[11px] font-mono"
                          />
                        </div>
                      </div>
                    );
                  }

                  if (field.type === 'textarea') {
                    return (
                      <div key={field.key}>
                        <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                          {field.label}
                        </label>
                        <textarea
                          rows={2}
                          value={String(val ?? '')}
                          onChange={(e) => updateProp(field.key, e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[12px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3] resize-y"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'json' || field.type === 'array' || field.type === 'list') {
                    return (
                      <JsonFieldEditor
                        key={field.key}
                        label={field.label}
                        value={val}
                        onCommit={(parsed) => updateProp(field.key, parsed)}
                      />
                    );
                  }

                  return (
                    <div key={field.key}>
                      <label className="block text-[11px] font-medium text-[#6E6E73] mb-1">
                        {field.label}
                      </label>
                      <input
                        type="text"
                        value={String(val ?? '')}
                        onChange={(e) => updateProp(field.key, e.target.value)}
                        className="w-full h-8 px-2.5 rounded-[9px] bg-[#F5F5F7] border border-black/[0.07] text-[12px] text-[#1D1D1F] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Local SFX Editor */}
            <div className="pt-3 border-t border-black/[0.06] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">
                  <Volume2 className="w-3.5 h-3.5 text-[#34C759]" />
                  <span>本镜绑定音效 (Local SFX)</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateLocalSfx([
                      ...(activeCompiled.raw.localSfx || []),
                      { atLocalBeat: 0, role: 'pop', gainDb: -6, label: '弹出音效' },
                    ])
                  }
                  className="text-[11px] font-semibold text-[#0071E3] hover:underline cursor-pointer"
                >
                  + 添加
                </button>
              </div>

              {(activeCompiled.raw.localSfx || []).length === 0 ? (
                <div className="text-[11px] text-[#86868B] py-1">
                  暂无音效点，可按本镜局部节拍绑定，拖动前镜时长时自动跟随。
                </div>
              ) : (
                <div className="space-y-1.5">
                  {(activeCompiled.raw.localSfx || []).map((cue, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 p-1.5 rounded-[10px] bg-[#F5F5F7] border border-black/[0.06]"
                    >
                      <select
                        value={cue.role || 'pop'}
                        onChange={(e) => {
                          const next = [...(activeCompiled.raw.localSfx || [])];
                          next[idx] = { ...cue, role: e.target.value };
                          updateLocalSfx(next);
                        }}
                        className="h-7 px-1.5 rounded-md bg-white border border-black/[0.07] text-[11px] flex-1 min-w-0"
                      >
                        {SFX_ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step={0.25}
                        min={0}
                        value={cue.atLocalBeat ?? 0}
                        onChange={(e) => {
                          const next = [...(activeCompiled.raw.localSfx || [])];
                          next[idx] = { ...cue, atLocalBeat: Number(e.target.value), atLocalSec: undefined };
                          updateLocalSfx(next);
                        }}
                        title="相对本镜拍点 (Beat)"
                        className="w-14 h-7 px-1.5 rounded-md bg-white border border-black/[0.07] text-[11px] font-mono text-center"
                      />
                      <span className="text-[10px] text-[#86868B]">拍</span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = (activeCompiled.raw.localSfx || []).filter((_, i) => i !== idx);
                          updateLocalSfx(next);
                        }}
                        className="p-1 text-[#86868B] hover:text-[#FF3B30] cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 text-[12px] text-[#86868B] text-center">选择一个分镜编辑参数</div>
        )}
      </div>
    </aside>
  );
}

function JsonFieldEditor({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: unknown;
  onCommit: (val: unknown) => void;
}) {
  const [text, setText] = React.useState(() => JSON.stringify(value ?? [], null, 2));
  const [invalid, setInvalid] = React.useState(false);

  React.useEffect(() => {
    setText(JSON.stringify(value ?? [], null, 2));
    setInvalid(false);
  }, [value]);

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-[11px] font-medium text-[#6E6E73]">{label}</label>
        {invalid && <span className="text-[10px] text-[#FF3B30]">JSON 格式错误</span>}
      </div>
      <textarea
        rows={4}
        value={text}
        onChange={(e) => {
          const next = e.target.value;
          setText(next);
          try {
            const parsed = JSON.parse(next);
            setInvalid(false);
            onCommit(parsed);
          } catch {
            setInvalid(true);
          }
        }}
        className={`w-full px-2.5 py-1.5 rounded-[9px] bg-[#F5F5F7] border text-[11px] font-mono text-[#1D1D1F] focus:bg-white focus:outline-none ${
          invalid ? 'border-[#FF3B30]' : 'border-black/[0.07] focus:border-[#0071E3]'
        }`}
      />
    </div>
  );
}
