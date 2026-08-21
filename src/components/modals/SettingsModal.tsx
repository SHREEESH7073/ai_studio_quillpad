import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Users, Keyboard, Sliders, Shield, LogOut, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'shortcuts' | 'workspace'>('profile');

  if (!isOpen) return null;

  const SHORTCUTS = [
    { key: '/', description: 'Trigger slash command menu to insert blocks' },
    { key: 'Cmd / Ctrl + K', description: 'Open quick search modal' },
    { key: 'Enter', description: 'Create a new block underneath' },
    { key: 'Backspace', description: 'Delete empty block or turn into paragraph' },
    { key: 'Tab', description: 'Indent or jump to next cell in tables' },
    { key: 'Shift + Tab', description: 'Outdent / jump to previous cell' },
    { key: 'Cmd / Ctrl + B', description: 'Bold highlighted text' },
    { key: 'Cmd / Ctrl + I', description: 'Italicize highlighted text' },
    { key: 'Cmd / Ctrl + E', description: 'Inline code snippet' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-2xl bg-[#141b24] border border-[#232e3d] rounded-2xl shadow-2xl overflow-hidden text-[#bfc7d6] flex flex-col md:flex-row max-h-[85vh]"
        >
          {/* Sidebar Tabs */}
          <div className="w-full md:w-56 bg-[#0f141b] border-b md:border-b-0 md:border-r border-[#232e3d] p-4 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#5d6778] px-3 py-2">
                Settings
              </div>
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-[#1e2736] text-white'
                    : 'text-[#8b98a5] hover:text-white hover:bg-[#18202c]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </button>
              <button
                onClick={() => setActiveTab('workspace')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  activeTab === 'workspace'
                    ? 'bg-[#1e2736] text-white'
                    : 'text-[#8b98a5] hover:text-white hover:bg-[#18202c]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Workspace Members</span>
              </button>
              <button
                onClick={() => setActiveTab('shortcuts')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  activeTab === 'shortcuts'
                    ? 'bg-[#1e2736] text-white'
                    : 'text-[#8b98a5] hover:text-white hover:bg-[#18202c]'
                }`}
              >
                <Keyboard className="w-4 h-4" />
                <span>Keyboard Shortcuts</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#232e3d]">
              <button
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#f87171] hover:bg-[#f87171]/10 rounded-xl transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Content Pane */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#232e3d]">
              <h3 className="text-base font-semibold text-white capitalize">
                {activeTab === 'profile' && 'My Profile'}
                {activeTab === 'workspace' && 'Workspace Members'}
                {activeTab === 'shortcuts' && 'Keyboard Shortcuts'}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-[#8b98a5] hover:text-white hover:bg-[#1e2736]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
                    alt={user?.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-[#2d3848]"
                  />
                  <div>
                    <div className="text-base font-medium text-white">{user?.name}</div>
                    <div className="text-xs text-[#8b98a5]">{user?.email}</div>
                    <span className="inline-block mt-1 text-[11px] px-2 py-0.5 bg-[#a1ced6]/10 text-[#a1ced6] rounded-md font-mono">
                      {user?.role || 'Team Lead'}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#232e3d]">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b98a5] mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      defaultValue={user?.name}
                      readOnly
                      className="w-full px-3 py-2 bg-[#0f141b] border border-[#2d3848] rounded-xl text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b98a5] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      defaultValue={user?.email}
                      readOnly
                      className="w-full px-3 py-2 bg-[#0f141b] border border-[#2d3848] rounded-xl text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div className="p-3 bg-[#0f141b] border border-[#232e3d] rounded-xl text-xs text-[#8b98a5] flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#a1ced6]" />
                    <span>Session secured with HttpOnly JWT token rotation & bcrypt authentication.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Workspace Members Tab */}
            {activeTab === 'workspace' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#8b98a5] pb-2">
                  <span>3 Active Members in Quillpad Workspace</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-[#0f141b] border border-[#232e3d] rounded-xl">
                    <div className="flex items-center gap-3">
                      <img
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                        alt="Alex Morgan"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-medium text-white">Alex Morgan (You)</div>
                        <div className="text-[11px] text-[#5d6778]">alex@quillpad.app</div>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-[#a1ced6]/10 text-[#a1ced6] rounded-md font-medium">
                      Workspace Owner
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#0f141b] border border-[#232e3d] rounded-xl">
                    <div className="flex items-center gap-3">
                      <img
                        src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80"
                        alt="Elena Rostova"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-medium text-white">Elena Rostova</div>
                        <div className="text-[11px] text-[#5d6778]">elena@quillpad.app</div>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-[#1a2332] text-[#bfc7d6] rounded-md">
                      Admin / Editor
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#0f141b] border border-[#232e3d] rounded-xl">
                    <div className="flex items-center gap-3">
                      <img
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                        alt="Marcus Vance"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="text-xs font-medium text-white">Marcus Vance</div>
                        <div className="text-[11px] text-[#5d6778]">marcus@quillpad.app</div>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-[#1a2332] text-[#bfc7d6] rounded-md">
                      Design Lead / Editor
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Shortcuts Tab */}
            {activeTab === 'shortcuts' && (
              <div className="space-y-2">
                {SHORTCUTS.map((sc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-[#0f141b] border border-[#232e3d] rounded-xl text-xs"
                  >
                    <span className="text-[#bfc7d6]">{sc.description}</span>
                    <kbd className="px-2 py-1 font-mono text-[11px] bg-[#1a2332] text-[#a1ced6] rounded-lg border border-[#2d3848]">
                      {sc.key}
                    </kbd>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
