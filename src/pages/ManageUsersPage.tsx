import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Eye, 
  ShieldCheck, 
  Check, 
  X, 
  UserCheck, 
  UserX,
  Calendar,
  Sparkles
} from 'lucide-react';
import { authService } from '../services/api';
import { UserProfile, SkinType } from '../types';
import { Modal } from '../components/common/Modal';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const ManageUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [skinTypeFilter, setSkinTypeFilter] = useState<string>('All');
  
  // Selected user for detail modal
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  // Status toggle confirmation modal
  const [userToToggle, setUserToToggle] = useState<UserProfile | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    setUsers(authService.getAllUsers());
  };

  const handleToggleStatusConfirm = () => {
    if (userToToggle) {
      // In demonstration, we simply toggle active status or update user in state
      const updated = users.map(u => {
        if (u.id === userToToggle.id) {
          return {
            ...u,
            notificationsEnabled: !u.notificationsEnabled // Used as demo active state toggle
          };
        }
        return u;
      });
      setUsers(updated);
      setUserToToggle(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSkin = skinTypeFilter === 'All' || u.skinType === skinTypeFilter;
    return matchesSearch && matchesSkin;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="pb-4 border-b border-[#E6E0D5]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#34483A] text-white text-xs font-semibold mb-2">
          <Users className="w-3.5 h-3.5 text-[#A8B99F]" />
          <span>User Directory Management</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
          Manage Registered User Profiles
        </h1>
        <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
          View user accounts and skin profiles.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6E0D5] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, or user ID..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-[11px] text-[#777A70] font-medium">Skin Type:</span>
          <select
            value={skinTypeFilter}
            onChange={(e) => setSkinTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs font-medium text-[#29372D] focus:outline-none focus:border-[#748A70]"
          >
            {['All', 'Combination', 'Oily', 'Dry', 'Sensitive', 'Normal'].map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-[#E6E0D5] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2EEE5] text-[#34483A] border-b border-[#E6E0D5]">
              <tr>
                <th className="py-3 px-4 font-semibold">User Details</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Reported Skin Type</th>
                <th className="py-3 px-4 font-semibold">Focus Concerns</th>
                <th className="py-3 px-4 font-semibold">Onboarding Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D5]">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#F7F4EC]/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#34483A]">{u.name}</div>
                    <div className="text-[11px] text-[#777A70]">{u.email} • ID: {u.id}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      u.role === 'admin'
                        ? 'bg-purple-100 text-purple-800 border border-purple-200'
                        : 'bg-[#A8B99F]/20 text-[#34483A] border border-[#A8B99F]/30'
                    }`}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-[#29372D]">
                    {u.skinType}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {u.concerns.slice(0, 2).map((c, i) => (
                        <span key={i} className="text-[10px] bg-[#F7F4EC] px-1.5 py-0.5 rounded border border-[#E6E0D5]">
                          {c}
                        </span>
                      ))}
                      {u.concerns.length > 2 && (
                        <span className="text-[10px] text-[#777A70]">+{u.concerns.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      u.onboardingCompleted 
                        ? 'text-emerald-800 bg-emerald-50' 
                        : 'text-amber-800 bg-amber-50'
                    }`}>
                      {u.onboardingCompleted ? 'Completed' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => setSelectedUser(u)}
                      className="p-1.5 rounded-lg text-[#748A70] hover:text-[#34483A] hover:bg-[#F2EEE5]"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserToToggle(u)}
                      className="p-1.5 rounded-lg text-[#777A70] hover:text-amber-700 hover:bg-amber-50"
                      title="Toggle Account Status"
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Detail View Modal */}
      <Modal
        isOpen={selectedUser !== null}
        onClose={() => setSelectedUser(null)}
        title="User Account Details"
        subtitle={`Viewing profile record for ${selectedUser?.name}`}
      >
        {selectedUser && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] space-y-2">
              <div className="flex justify-between py-1 border-b border-[#E6E0D5]">
                <span className="text-[#777A70]">User ID:</span>
                <span className="font-mono font-semibold text-[#34483A]">{selectedUser.id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E6E0D5]">
                <span className="text-[#777A70]">Full Name:</span>
                <span className="font-semibold text-[#34483A]">{selectedUser.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E6E0D5]">
                <span className="text-[#777A70]">Email Address:</span>
                <span className="font-semibold text-[#34483A]">{selectedUser.email}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E6E0D5]">
                <span className="text-[#777A70]">Registered Role:</span>
                <span className="font-semibold capitalize text-[#34483A]">{selectedUser.role}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E6E0D5]">
                <span className="text-[#777A70]">Age Range:</span>
                <span className="font-semibold text-[#34483A]">{selectedUser.ageRange}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E6E0D5]">
                <span className="text-[#777A70]">Self-Reported Skin Type:</span>
                <span className="font-semibold text-[#34483A]">{selectedUser.skinType}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#777A70]">Account Created:</span>
                <span className="font-semibold text-[#34483A]">{selectedUser.createdAt}</span>
              </div>
            </div>

            <div>
              <span className="font-bold text-[#34483A] block mb-1.5">Logged Skin Concerns:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedUser.concerns.map(c => (
                  <span key={c} className="px-2.5 py-1 rounded-lg bg-white border border-[#E6E0D5] text-[11px] text-[#34483A]">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="font-bold text-[#34483A] block mb-1.5">Ingredient Avoidances:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedUser.sensitivities.length > 0 ? (
                  selectedUser.sensitivities.map(s => (
                    <span key={s} className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-[#777A70] italic">None reported.</span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E6E0D5] text-right">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2 rounded-xl bg-[#34483A] text-white font-semibold text-xs"
              >
                Close View
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation Modal */}
      <Modal
        isOpen={userToToggle !== null}
        onClose={() => setUserToToggle(null)}
        title="Confirm User Status Modification"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#777A70] leading-relaxed">
            Are you sure you want to toggle the status for account <strong>{userToToggle?.name}</strong> ({userToToggle?.email})?
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUserToToggle(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#777A70] hover:bg-[#F2EEE5]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleToggleStatusConfirm}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D]"
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>

      <DisclaimerNotice />
    </div>
  );
};
