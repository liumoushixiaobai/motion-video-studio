import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Layers, Palette, Search, Sparkles, X } from 'lucide-react';
import { extractDirectUiStyleId } from '@core/theme';
import type { StyleKit, UiStyleItem } from '@core/types';

interface StylePickerPopoverProps {
  styleKitId: string;
  styleKits: StyleKit[];
  uiStyles: UiStyleItem[];
  onChangeStyleKit: (kitOrStyleId: string) => void;
}

const CATEGORY_ORDER = [
  '优秀艺术家画风',
  '游戏风格设计',
  '网站与产品设计',
  '艺术品与流派设计',
  '经典视觉皮肤',
];

export function StylePickerPopover({
  styleKitId,
  styleKits,
  uiStyles,
  onChangeStyleKit,
}: StylePickerPopoverProps) {
  const [open, setOpen] = useState(false);
  const directUiId = extractDirectUiStyleId(styleKitId);
  const [tab, setTab] = useState<'kits' | 'skins'>(directUiId ? 'skins' : 'kits');
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const activeDirectStyle = useMemo(
    () => (directUiId ? uiStyles.find((s) => s.id === directUiId) ?? null : null),
    [directUiId, uiStyles]
  );

  const activeKit = useMemo(
    () => (!activeDirectStyle ? styleKits.find((k) => k.id === styleKitId) ?? styleKits[0] ?? null : null),
    [activeDirectStyle, styleKits, styleKitId]
  );

  const categories = useMemo(() => {
    const present = new Set(uiStyles.map((s) => s.category || '其他'));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    for (const c of present) {
      if (!ordered.includes(c)) ordered.push(c);
    }
    return ordered;
  }, [uiStyles]);

  const filteredSkins = useMemo(() => {
    const q = query.trim().toLowerCase();
    return uiStyles.filter((s) => {
      if (category !== 'all' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        String(s.enName || '').toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        String(s.uiArchetype || '').toLowerCase().includes(q) ||
        String(s.designSpec?.containerShape || '').toLowerCase().includes(q) ||
        String(s.designSpec?.microMotif || '').toLowerCase().includes(q) ||
        (s.designSpec?.microDetails || []).some((d) => d.toLowerCase().includes(q)) ||
        String(s.origin || '').toLowerCase().includes(q) ||
        (s.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [uiStyles, category, query]);

  const triggerLabel = activeDirectStyle
    ? activeDirectStyle.name
    : activeKit?.name || styleKitId || '选择视觉风格';

  const triggerAccent = activeDirectStyle?.tokens?.accent || '#0071E3';
  const triggerBg = activeDirectStyle?.tokens?.bg || '#F5F5F7';

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setTab(directUiId ? 'skins' : 'kits');
          setOpen((v) => !v);
        }}
        className="flex items-center gap-2 bg-[#F5F5F7] hover:bg-[#ECECF1] border border-black/[0.08] rounded-full pl-2.5 pr-2.5 py-1 transition cursor-pointer"
        title="切换多角色 Style Kit 或任意 156 套真实结构视觉皮肤"
      >
        {activeDirectStyle ? (
          <span
            className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
            style={{ background: triggerBg }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: triggerAccent }} />
          </span>
        ) : (
          <Palette className="w-3.5 h-3.5 text-[#0071E3] shrink-0" />
        )}
        <span className="text-[11px] font-medium text-[#6E6E73] hidden md:inline shrink-0">
          {activeDirectStyle ? '视觉皮肤' : 'Style Kit'}
        </span>
        <span className="text-[12px] font-semibold text-[#1D1D1F] max-w-[205px] truncate">
          {triggerLabel}
        </span>
        {activeDirectStyle?.uiArchetype && (
          <span className="hidden xl:inline px-1.5 py-0.2 rounded-full bg-[#0071E3]/10 text-[#0071E3] text-[10px] font-mono shrink-0">
            {activeDirectStyle.uiArchetype}
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-[#86868B] shrink-0" />
      </button>

      {open && (
        <div className="apple-panel absolute left-1/2 -translate-x-1/2 top-11 w-[560px] max-w-[92vw] max-h-[76vh] rounded-[18px] flex flex-col overflow-hidden z-50">
          {/* Header with Apple Segmented Control */}
          <div className="px-4 py-3 border-b border-black/[0.08] flex items-center justify-between gap-2 bg-[#FAFAFC]">
            <div className="flex items-center gap-1 p-0.5 rounded-[10px] bg-[#E8E8ED]/80 border border-black/[0.06]">
              <button
                type="button"
                onClick={() => setTab('kits')}
                className={`px-3 py-1 rounded-[8px] text-[12px] font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  tab === 'kits'
                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#0071E3]" />
                <span>风格套装 ({styleKits.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('skins')}
                className={`px-3 py-1 rounded-[8px] text-[12px] font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  tab === 'skins'
                    ? 'bg-white text-[#1D1D1F] shadow-xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#0071E3]" />
                <span>全部视觉皮肤 ({uiStyles.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-full bg-[#E8E8ED] hover:bg-[#DDDDE4] flex items-center justify-center text-[#1D1D1F] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {tab === 'kits' ? (
            <div className="p-3 overflow-y-auto space-y-2 bg-[#F5F5F7]/50">
              {styleKits.map((kit) => {
                const isSelected = !activeDirectStyle && kit.id === styleKitId;
                return (
                  <button
                    key={kit.id}
                    type="button"
                    onClick={() => {
                      onChangeStyleKit(kit.id);
                      setOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-[14px] border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0071E3]/[0.07] border-[#0071E3]/40'
                        : 'bg-white border-black/[0.08] hover:border-[#0071E3]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[13px] font-semibold text-[#1D1D1F]">{kit.name}</div>
                      {isSelected && <Check className="w-4 h-4 text-[#0071E3] shrink-0" />}
                    </div>
                    <p className="text-[11px] text-[#6E6E73] mt-1 leading-relaxed">
                      {kit.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {kit.roles.map((r) => {
                        const matched = uiStyles.find((s) => s.id === r.uiStyleId);
                        return (
                          <span
                            key={r.role}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F5F7] border border-black/[0.06] text-[10px] text-[#1D1D1F]"
                          >
                            <span
                              className="w-2 h-2 rounded-full border border-black/15"
                              style={{ background: matched?.tokens?.accent || '#0071E3' }}
                            />
                            <span className="font-mono uppercase text-[#6E6E73]">{r.role}</span>
                            <span>{r.ratio}</span>
                          </span>
                        );
                      })}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              {/* Search & Category Pills */}
              <div className="px-3.5 py-2.5 border-b border-black/[0.06] space-y-2 bg-white">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索艺术家 / 游戏 / 网站 / 结构原型（如 葛饰北斋、Persona、cyber-chamfer）..."
                    className="w-full h-8 pl-8 pr-3 rounded-full bg-[#F5F5F7] border border-black/[0.08] text-[12px] text-[#1D1D1F] placeholder:text-[#86868B] focus:bg-white focus:outline-none focus:border-[#0071E3]"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => setCategory('all')}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition ${
                      category === 'all'
                        ? 'bg-[#0071E3] text-white'
                        : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]'
                    }`}
                  >
                    全部 ({uiStyles.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium cursor-pointer transition ${
                        category === cat
                          ? 'bg-[#0071E3] text-white'
                          : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* 156 Skins Grid */}
              <div className="p-3 overflow-y-auto grid grid-cols-2 gap-2 bg-[#F5F5F7]/50 max-h-[420px]">
                {filteredSkins.map((skin) => {
                  const isSelected = activeDirectStyle?.id === skin.id;
                  const t = skin.tokens;
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      onClick={() => {
                        onChangeStyleKit(`style:${skin.id}`);
                        setOpen(false);
                      }}
                      className={`text-left p-2.5 rounded-[13px] border transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                        isSelected
                          ? 'bg-[#0071E3]/[0.08] border-[#0071E3]'
                          : 'bg-white border-black/[0.08] hover:border-[#0071E3]/50 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="text-[12px] font-semibold text-[#1D1D1F] truncate">
                            {skin.name}
                          </div>
                          <div className="text-[10px] text-[#86868B] truncate mt-0.5">
                            {skin.designSpec?.containerShape || skin.category}
                          </div>
                        </div>
                        <div className="flex items-center -space-x-1 shrink-0 pt-0.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ background: t?.bg || '#F5F5F7' }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ background: t?.accent || '#0071E3' }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ background: t?.accent2 || t?.text || '#1D1D1F' }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="px-1.5 py-0.2 rounded bg-[#F5F5F7] text-[#6E6E73] text-[9px] font-mono truncate">
                            {skin.uiArchetype || t?.pattern || 'standard'}
                          </span>
                          {skin.designSpec?.microMotif && (
                            <span className="px-1.5 py-0.2 rounded bg-[#0071E3]/[0.08] text-[#0071E3] text-[9px] font-mono truncate">
                              {skin.designSpec.microMotif}
                            </span>
                          )}
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#0071E3] shrink-0" />}
                      </div>
                    </button>
                  );
                })}
                {filteredSkins.length === 0 && (
                  <div className="col-span-2 py-8 text-center text-[12px] text-[#86868B]">
                    未找到匹配的视觉皮肤
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
