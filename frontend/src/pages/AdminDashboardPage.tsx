import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Database, 
  FileText, 
  Camera, 
  TrendingUp, 
  ShieldAlert, 
  ArrowRight, 
  Plus, 
  ExternalLink,
  Sparkles,
  BarChart3,
  Calendar
} from 'lucide-react';
import { adminService, analysisService, productService, ingredientService, tipService } from '../services/api';
import { UserProfile } from '../types';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const AdminDashboardPage: React.FC = () => {
  const [userCount, setUserCount] = useState(0);
  const [analysisCount, setAnalysisCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [ingredientCount, setIngredientCount] = useState(0);
  const [tipCount, setTipCount] = useState(0);
  const [recentUsers, setRecentUsers] = useState<UserProfile[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    // Users come from the database (through the admin API)
    adminService.getStats().then((res) => {
      if (res.success && res.stats) setUserCount(res.stats.totalUsers);
      else setLoadError(res.error || 'Could not load user statistics.');
    });
    adminService.listUsers().then((res) => {
      if (res.success) {
        // Newest registrations first
        const newest = [...res.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setRecentUsers(newest.slice(0, 5));
      }
    });

    setAnalysisCount(analysisService.getAllRecords().length);
    setProductCount(productService.getAllProducts().length);
    setIngredientCount(ingredientService.getAllIngredients().length);
    setTipCount(tipService.getAllTips().length);
  }, []);

  const stats = [
    { label: 'Registered Users', value: userCount, icon: Users, link: '/admin/users', color: 'text-blue-700 bg-blue-50' },
    { label: 'Saved Analyses', value: analysisCount, icon: Camera, link: '/progress', color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Shelf Products', value: productCount, icon: BarChart3, link: '/products', color: 'text-amber-700 bg-amber-50' },
    { label: 'Ingredient References', value: ingredientCount, icon: Database, link: '/admin/ingredients', color: 'text-[#748A70] bg-[#A8B99F]/20' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="pb-4 border-b border-[#E6E0D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#34483A] text-white text-xs font-semibold mb-2">
            <ShieldAlert className="w-3.5 h-3.5 text-[#A8B99F]" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            SmartSkinAI System Administration
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Users, content, and ingredient data.
          </p>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#DCC9AE] text-[#34483A] bg-white text-xs font-semibold hover:bg-[#F2EEE5] transition-colors"
        >
          <span>Return to User App View</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loadError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
          {loadError}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.link}
              className="bg-white rounded-3xl p-5 border border-[#E6E0D5] shadow-xs hover:border-[#A8B99F] transition-all flex items-center justify-between group"
            >
              <div>
                <span className="text-[11px] font-semibold text-[#777A70] uppercase tracking-wider block mb-1">
                  {stat.label}
                </span>
                <span className="font-serif text-2xl font-bold text-[#34483A]">
                  {stat.value}
                </span>
              </div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${stat.color} group-hover:scale-105 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Admin Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/admin/ingredients"
          className="p-6 rounded-3xl bg-white border border-[#E6E0D5] shadow-xs hover:border-[#748A70] transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[#A8B99F]/20 text-[#34483A] flex items-center justify-center">
              <Database className="w-5 h-5 text-[#748A70]" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#34483A]">
              Ingredient Reference Data
            </h3>
            <p className="text-xs text-[#777A70] leading-relaxed">
              Ingredient ratings and sources.
            </p>
          </div>
          <div className="flex items-center text-xs font-semibold text-[#748A70] group-hover:translate-x-1 transition-transform">
            <span>Manage Library ({ingredientCount} items)</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </Link>

        <Link
          to="/admin/users"
          className="p-6 rounded-3xl bg-white border border-[#E6E0D5] shadow-xs hover:border-[#748A70] transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#34483A]">
              User Account Directory
            </h3>
            <p className="text-xs text-[#777A70] leading-relaxed">
              View and manage user accounts.
            </p>
          </div>
          <div className="flex items-center text-xs font-semibold text-[#748A70] group-hover:translate-x-1 transition-transform">
            <span>Inspect Users ({userCount} accounts)</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </Link>

        <Link
          to="/admin/content"
          className="p-6 rounded-3xl bg-white border border-[#E6E0D5] shadow-xs hover:border-[#748A70] transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#34483A]">
              System Skincare Content
            </h3>
            <p className="text-xs text-[#777A70] leading-relaxed">
              Publish tips and guidance.
            </p>
          </div>
          <div className="flex items-center text-xs font-semibold text-[#748A70] group-hover:translate-x-1 transition-transform">
            <span>Edit System Tips ({tipCount} tips)</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </Link>
      </div>

      {/* Recent Administrative Activity Log */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E6E0D5]">
          <h3 className="font-serif text-base font-bold text-[#34483A]">
            Recently Registered Users
          </h3>
          <span className="text-[11px] text-[#777A70]">Live from the database</span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#E6E0D5]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2EEE5] text-[#34483A] border-b border-[#E6E0D5]">
              <tr>
                <th className="py-2.5 px-3.5 font-semibold">Name</th>
                <th className="py-2.5 px-3.5 font-semibold">Email</th>
                <th className="py-2.5 px-3.5 font-semibold">Registered</th>
                <th className="py-2.5 px-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D5] bg-white">
              {recentUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 px-3.5 text-center text-[#777A70]">No users to show yet.</td>
                </tr>
              )}
              {recentUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#F7F4EC]/50">
                  <td className="py-2.5 px-3.5 font-medium text-[#34483A]">{u.name}</td>
                  <td className="py-2.5 px-3.5 text-[#777A70]">{u.email}</td>
                  <td className="py-2.5 px-3.5 text-[#777A70]">{u.createdAt}</td>
                  <td className="py-2.5 px-3.5">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      u.isActive === false
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {u.isActive === false ? 'Deactivated' : 'Active'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <DisclaimerNotice />
    </div>
  );
};
