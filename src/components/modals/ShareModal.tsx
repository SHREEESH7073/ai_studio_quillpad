import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, UserPlus, Shield, Trash2, Mail, Globe } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useCollab } from '../../context/CollabContext';
import { api } from '../../lib/api';
import { ShareRole } from '../../types';

export const ShareModal: React.FC = () => {
  const { isShareModalOpen, closeShareModal } = useCollab();
  const { activePage, showToast } = useWorkspace();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<ShareRole>('editor');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isShareModalOpen || !activePage) return null;

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await api.collaborators.invite(activePage.id, email, role);
      if (res.success) {
        showToast(`Invited ${email} as ${role}`);
        setEmail('');
      } else {
        setError(res.message || 'Failed to invite collaborator.');
      }
    } catch (err: any) {
      setError(err?.message || 'Network error.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    showToast('Page link copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="w-full max-w-lg bg-[#141b24] border border-[#232e3d] rounded-2xl shadow-2xl overflow-hidden text-[#bfc7d6]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#232e3d]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#a1ced6]/10 text-[#a1ced6] flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Share "{activePage.title}"</h3>
                <p className="text-xs text-[#8b98a5]">Invite teammates to view or edit this document</p>
              </div>
            </div>
            <button
              onClick={closeShareModal}
              className="p-1.5 rounded-lg text-[#8b98a5] hover:text-white hover:bg-[#1e2736] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6">
            {/* Invite Form */}
            <form onSubmit={handleInvite} className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b98a5]">
                Invite by Email
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5d6778]" />
                  <input
                    type="email"
                    placeholder="teammate@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    className="w-full pl-9 pr-3 py-2 bg-[#0f141b] border border-[#2d3848] rounded-xl text-sm text-white placeholder-[#5d6778] focus:outline-none focus:border-[#a1ced6]"
                  />
                </div>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as ShareRole)}
                  className="py-2 px-3 bg-[#0f141b] border border-[#2d3848] rounded-xl text-sm text-white focus:outline-none focus:border-[#a1ced6]"
                >
                  <option value="viewer">Can View</option>
                  <option value="editor">Can Edit</option>
                  <option value="owner">Full Access (Owner)</option>
                </select>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#a1ced6] text-[#0f141b] text-sm font-semibold rounded-xl hover:bg-[#b8e1e8] transition-colors disabled:opacity-50 shadow-sm"
                >
                  {isSubmitting ? 'Inviting...' : 'Invite'}
                </button>
              </div>
              {error && <p className="text-xs text-[#f87171]">{error}</p>}
            </form>

            {/* General Access Link */}
            <div className="flex items-center justify-between p-3 bg-[#0f141b] border border-[#232e3d] rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#232e3d] flex items-center justify-center text-[#8b98a5]">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Anyone with the link</div>
                  <div className="text-xs text-[#8b98a5]">Workspace members can view and collaborate</div>
                </div>
              </div>
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1a2332] hover:bg-[#232e3d] text-xs font-medium text-[#bfc7d6] rounded-lg transition-colors border border-[#2d3848]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#a1ced6]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>

            {/* Collaborator List */}
            <div className="space-y-3">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#8b98a5]">
                Current Collaborators
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {/* Document Creator / Owner */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#0f141b]/60 border border-[#1e2736]">
                  <div className="flex items-center gap-3">
                    <img
                      src={activePage.createdBy?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=Creator`}
                      alt="Creator"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-xs font-medium text-white">{activePage.createdBy?.name || 'Alex Morgan'}</div>
                      <div className="text-[11px] text-[#5d6778]">Document Owner</div>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#a1ced6] px-2.5 py-1 bg-[#a1ced6]/10 rounded-full">
                    Owner
                  </span>
                </div>

                {/* Additional Collaborators */}
                {activePage.collaborators &&
                  activePage.collaborators.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#0f141b]/60 border border-[#1e2736]"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={c.user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${c.user.name}`}
                          alt={c.user?.name}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                        <div>
                          <div className="text-xs font-medium text-white">{c.user?.name}</div>
                          <div className="text-[11px] text-[#5d6778]">{c.user?.email}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#8b98a5] capitalize px-2 py-0.5 bg-[#1a2332] rounded-md border border-[#2d3848]">
                          {c.role}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end px-6 py-3 bg-[#0f141b] border-t border-[#232e3d]">
            <button
              onClick={closeShareModal}
              className="px-4 py-1.5 text-xs font-medium text-[#8b98a5] hover:text-white transition-colors"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
