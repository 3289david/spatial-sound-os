'use client';

import { useState } from 'react';
import AppShell from '@/components/AppShell';
import { useStore } from '@/store/use-store';
import type { AutomationRule } from '@/lib/types';
import { Plus, Trash2, Clock, Power, PowerOff } from 'lucide-react';
import clsx from 'clsx';

export default function AutomationPage() {
  const { rules, addRule, updateRule, removeRule, automationEnabled, toggleAutomation, modes } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    trigger: 'time' as const,
    timeStart: '09:00',
    timeEnd: '12:00',
    modeId: '',
  });

  function handleAdd() {
    if (!newRule.name.trim() || !newRule.modeId) return;
    const rule: AutomationRule = {
      id: `rule-${Date.now()}`,
      name: newRule.name.trim(),
      enabled: true,
      trigger: newRule.trigger,
      timeStart: newRule.timeStart,
      timeEnd: newRule.timeEnd,
      modeId: newRule.modeId,
    };
    addRule(rule);
    setNewRule({ name: '', trigger: 'time', timeStart: '09:00', timeEnd: '12:00', modeId: '' });
    setShowAdd(false);
  }

  return (
    <AppShell>
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1">Automation</h1>
            <p className="text-sm text-muted">Auto-switch modes based on time of day</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={toggleAutomation}
              className={clsx(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition',
                automationEnabled ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-muted'
              )}
            >
              {automationEnabled ? <Power size={14} /> : <PowerOff size={14} />}
              {automationEnabled ? 'On' : 'Off'}
            </button>
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent text-sm text-white hover:bg-accent-light transition"
            >
              <Plus size={14} /> Add Rule
            </button>
          </div>
        </div>

        {/* Add rule form */}
        {showAdd && (
          <div className="mb-6 p-4 rounded-xl border border-accent/30 bg-accent/5 space-y-3">
            <input
              type="text"
              value={newRule.name}
              onChange={e => setNewRule({ ...newRule, name: e.target.value })}
              placeholder="Rule name..."
              className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border text-sm focus:outline-none focus:border-accent/50"
            />
            <div className="flex gap-3">
              <div>
                <label className="text-xs text-muted block mb-1">Start Time</label>
                <input
                  type="time"
                  value={newRule.timeStart}
                  onChange={e => setNewRule({ ...newRule, timeStart: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-bg-card border border-border text-sm focus:outline-none focus:border-accent/50"
                />
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">End Time</label>
                <input
                  type="time"
                  value={newRule.timeEnd}
                  onChange={e => setNewRule({ ...newRule, timeEnd: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-bg-card border border-border text-sm focus:outline-none focus:border-accent/50"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-muted block mb-1">Mode</label>
                <select
                  value={newRule.modeId}
                  onChange={e => setNewRule({ ...newRule, modeId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-bg-card border border-border text-sm focus:outline-none focus:border-accent/50"
                >
                  <option value="">Select mode...</option>
                  {modes.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>
            <button
              onClick={handleAdd}
              disabled={!newRule.name.trim() || !newRule.modeId}
              className="px-4 py-2 rounded-lg bg-accent text-sm text-white hover:bg-accent-light disabled:opacity-50 transition"
            >
              Add Rule
            </button>
          </div>
        )}

        {/* Rules list */}
        {rules.length === 0 ? (
          <div className="text-center py-20 text-muted">
            <Clock size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-lg mb-1">No automation rules</p>
            <p className="text-sm">Create rules to auto-switch modes based on time</p>
          </div>
        ) : (
          <div className="space-y-2">
            {rules.map(rule => {
              const mode = modes.find(m => m.id === rule.modeId);
              return (
                <div
                  key={rule.id}
                  className={clsx(
                    'flex items-center gap-4 p-4 rounded-xl border transition',
                    rule.enabled ? 'border-border bg-bg-card' : 'border-border bg-bg-card/50 opacity-60'
                  )}
                >
                  <button
                    onClick={() => updateRule(rule.id, { enabled: !rule.enabled })}
                    className={clsx(
                      'w-10 h-6 rounded-full transition-colors relative',
                      rule.enabled ? 'bg-accent' : 'bg-zinc-700'
                    )}
                  >
                    <div className={clsx(
                      'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                      rule.enabled ? 'translate-x-4' : 'translate-x-0.5'
                    )} />
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{rule.name}</p>
                    <p className="text-xs text-muted">
                      {rule.timeStart} — {rule.timeEnd} → {mode?.name || 'Unknown mode'}
                    </p>
                  </div>

                  <button
                    onClick={() => removeRule(rule.id)}
                    className="p-2 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
