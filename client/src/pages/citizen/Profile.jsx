import React, { useState } from 'react'
import { User, Phone, Mail, Lock, Shield, CheckCircle2 } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { useAuth } from '../../context/AuthContext'
import { userService } from '../../services/userService'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, refreshUser, updatePassword } = useAuth()

  // Profile fields
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [savingProfile, setSavingProfile] = useState(false)

  // Password fields
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Name cannot be empty')
      return
    }

    try {
      setSavingProfile(true)
      await userService.updateProfile({ name: name.trim(), phone: phone.trim() })
      await refreshUser()
      toast.success('Profile updated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    try {
      setSavingPassword(true)
      await updatePassword(newPassword)
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Password updated successfully via Supabase Auth!')
    } catch (err) {
      toast.error(err.message || 'Failed to change password')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 flex items-center gap-2">
          <User className="w-7 h-7 text-teal-600" />
          Citizen Profile & Credentials
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your verified contact details and authentication credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: Avatar & Summary */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-5 text-center flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-navy-800 to-teal-600 text-white flex items-center justify-center text-3xl font-bold shadow-md">
            {user?.name?.charAt(0) || 'C'}
          </div>

          <div>
            <h3 className="font-bold text-slate-900 text-lg">{user?.name}</h3>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">
              Verified Citizen
            </span>
          </div>

          <div className="w-full pt-4 border-t border-slate-100 text-left space-y-2 text-xs text-slate-500">
            <div className="flex justify-between">
              <span>Account Role:</span>
              <span className="font-semibold text-slate-800 capitalize">{user?.role}</span>
            </div>
            <div className="flex justify-between">
              <span>Supabase UID:</span>
              <span className="font-mono text-[10px] text-slate-400 truncate max-w-[120px]">
                {user?.supabaseUserId}
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Edit Details & Password */}
        <div className="md:col-span-2 space-y-6">
          {/* Contact Details */}
          <form
            onSubmit={handleUpdateProfile}
            className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-2xs space-y-5"
          >
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Personal Information
            </h3>

            <Input
              label="Full Name"
              type="text"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Email Address"
              type="email"
              icon={Mail}
              value={user?.email || ''}
              disabled
              helperText="Email is bound to your Supabase Auth account"
            />

            <Input
              label="Phone Number"
              type="tel"
              icon={Phone}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              helperText="Used for municipal SMS alerts regarding grievance progress"
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="secondary" size="md" loading={savingProfile}>
                Save Profile
              </Button>
            </div>
          </form>

          {/* Password Update via Supabase */}
          <form
            onSubmit={handleChangePassword}
            className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-2xs space-y-5"
          >
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Shield className="w-4 h-4 text-teal-600" />
              <span>Change Security Password</span>
            </h3>

            <Input
              label="New Password"
              type="password"
              icon={Lock}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              helperText="Minimum 6 characters"
              required
            />

            <Input
              label="Confirm New Password"
              type="password"
              icon={Lock}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" size="md" loading={savingPassword}>
                Update Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

