import { Camera, KeyRound, Save, ShieldCheck, UserRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import AppCard from '../components/ui/AppCard.jsx'
import Button from '../components/ui/Button.jsx'
import Input from '../components/ui/Input.jsx'
import api from '../services/apiService.js'
import { getStoredSession, saveUser } from '../services/authService.js'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace('/api', '')

function assetUrl(path) {
  if (!path) return ''
  return path.startsWith('http') ? path : `${apiOrigin}${path}`
}

function AccountSettingsPage() {
  const { user: storedUser } = getStoredSession()
  const [user, setUser] = useState(storedUser)
  const [profile, setProfile] = useState(null)
  const [accountForm, setAccountForm] = useState({
    name: storedUser?.name || '',
    phone: storedUser?.phone || '',
  })
  const [profileForm, setProfileForm] = useState({
    educationLevel: '',
    subjects: '',
    learningGoals: '',
    location: '',
    preferredStudyTime: '',
    guardianName: '',
    guardianPhone: '',
    qualification: '',
    experience: '',
    levels: '',
    hourlyRate: '',
    availability: '',
    teachingMode: 'online',
    bio: '',
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  })
  const [status, setStatus] = useState('')
  const [isWorking, setIsWorking] = useState(false)

  const isTeacher = user?.role === 'teacher'
  const isStudent = user?.role === 'student'
  const hasRoleProfile = isTeacher || isStudent
  const storedUserId = storedUser?._id
  const avatar = assetUrl(user?.avatarUrl || profile?.photoUrl)

  useEffect(() => {
    let active = true

    async function loadProfile() {
      if (!storedUserId || !hasRoleProfile) return

      const list = isTeacher ? await api.teacherProfiles.list() : await api.studentProfiles.list()
      const profiles = list.profiles || []
      const ownProfile = profiles.find((item) => item.user?._id === storedUserId)

      if (!active || !ownProfile) return

      setProfile(ownProfile)
      setProfileForm((form) => ({
        ...form,
        educationLevel: ownProfile.educationLevel || '',
        subjects: (ownProfile.subjectsInterested || ownProfile.subjects || []).join(', '),
        learningGoals: ownProfile.learningGoals || '',
        location: ownProfile.location || '',
        preferredStudyTime: ownProfile.preferredStudyTime || '',
        guardianName: ownProfile.guardianName || '',
        guardianPhone: ownProfile.guardianPhone || '',
        qualification: ownProfile.qualification || '',
        experience: ownProfile.experience ?? '',
        levels: (ownProfile.levels || []).join(', '),
        hourlyRate: ownProfile.hourlyRate ?? '',
        availability: (ownProfile.availability || []).join(', '),
        teachingMode: ownProfile.teachingMode || 'online',
        bio: ownProfile.bio || '',
      }))
    }

    void loadProfile().catch((error) => {
      if (active) setStatus(error.response?.data?.message || 'Profile could not be loaded.')
    })

    return () => {
      active = false
    }
  }, [hasRoleProfile, isTeacher, storedUserId])

  const roleLabel = useMemo(() => {
    if (isTeacher) return 'Teacher profile'
    if (isStudent) return 'Student profile'
    return 'Account profile'
  }, [isStudent, isTeacher])

  const runAction = async (label, action, successMessage) => {
    setIsWorking(true)
    setStatus(`${label}...`)

    try {
      const result = await action()
      setStatus(successMessage)
      return result
    } catch (error) {
      setStatus(error.response?.data?.message || error.message || 'Action failed')
      return null
    } finally {
      setIsWorking(false)
    }
  }

  const saveAccount = () =>
    runAction(
      'Saving account',
      async () => {
        const result = await api.auth.updateMe(accountForm)
        setUser(result.user)
        saveUser(result.user)
      },
      'Account saved.',
    )

  const saveProfile = () =>
    runAction(
      'Saving profile',
      async () => {
        const listValue = (value) =>
          value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean)

        if (isTeacher) {
          const result = await api.teacherProfiles.create({
            qualification: profileForm.qualification || 'New teacher',
            experience: Number(profileForm.experience) || 0,
            subjects: listValue(profileForm.subjects),
            levels: listValue(profileForm.levels),
            hourlyRate: Number(profileForm.hourlyRate) || 0,
            location: profileForm.location,
            availability: listValue(profileForm.availability),
            teachingMode: profileForm.teachingMode,
            bio: profileForm.bio,
            photoUrl: user?.avatarUrl,
          })
          setProfile(result.profile)
          return
        }

        const result = await api.studentProfiles.create({
          educationLevel: profileForm.educationLevel || 'New learner',
          subjectsInterested: listValue(profileForm.subjects),
          learningGoals: profileForm.learningGoals,
          location: profileForm.location,
          preferredStudyTime: profileForm.preferredStudyTime,
          guardianName: profileForm.guardianName,
          guardianPhone: profileForm.guardianPhone,
          photoUrl: user?.avatarUrl,
        })
        setProfile(result.profile)
      },
      'Profile saved and visible across dashboards.',
    )

  const changePassword = () =>
    runAction(
      'Changing password',
      async () => {
        await api.auth.changePassword(passwordForm)
        setPasswordForm({ currentPassword: '', newPassword: '' })
      },
      'Password changed. Use the new password next time you log in.',
    )

  const uploadAvatar = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    void runAction(
      'Uploading photo',
      async () => {
        const formData = new FormData()
        formData.append('avatar', file)
        const result = await api.auth.uploadAvatar(formData)
        setUser(result.user)
        saveUser(result.user)
        if (profile) {
          setProfile({ ...profile, photoUrl: result.avatarUrl })
        }
      },
      'Profile photo uploaded.',
    )
  }

  return (
    <div className="animate-rise-in space-y-6">
      <AppCard
        eyebrow="Settings"
        title="Account, profile, password, and photo"
        description="Changes are saved through backend APIs and appear in role dashboards."
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-center">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-soft text-brand-700">
            {avatar ? (
              <img src={avatar} alt={user?.name || 'Profile'} className="h-full w-full object-cover" />
            ) : (
              <UserRound className="h-10 w-10" />
            )}
          </div>
          <div className="flex-1">
            <h3 className="font-display text-2xl text-ink">{user?.name}</h3>
            <p className="mt-1 text-sm text-muted">{user?.email}</p>
            <p className="mt-2 text-sm font-semibold text-brand-700">{roleLabel}</p>
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-sm font-semibold text-ink shadow-sm transition hover:bg-soft">
            <Camera className="h-4 w-4" />
            Upload photo
            <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={uploadAvatar} />
          </label>
        </div>

        {status ? (
          <div className="mt-5 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm font-medium text-muted-strong">
            {status}
          </div>
        ) : null}
      </AppCard>

      <AppCard eyebrow="Account" title="Basic account details">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Full name"
            value={accountForm.name}
            onChange={(event) => setAccountForm((form) => ({ ...form, name: event.target.value }))}
          />
          <Input
            label="Phone"
            value={accountForm.phone}
            onChange={(event) => setAccountForm((form) => ({ ...form, phone: event.target.value }))}
          />
          <Input label="Email" value={user?.email || ''} readOnly />
          <Input label="Authentication" value="Local email and password" readOnly />
        </div>
        <Button className="mt-4" disabled={isWorking} icon={Save} onClick={saveAccount}>
          Save account
        </Button>
      </AppCard>

      {hasRoleProfile ? (
      <AppCard eyebrow="Profile" title={roleLabel}>
        <div className="grid gap-4 md:grid-cols-2">
        {isTeacher ? (
          <>
              <Input label="Qualification" value={profileForm.qualification} onChange={(event) => setProfileForm((form) => ({ ...form, qualification: event.target.value }))} />
              <Input label="Experience years" type="number" value={profileForm.experience} onChange={(event) => setProfileForm((form) => ({ ...form, experience: event.target.value }))} />
              <Input label="Subjects" value={profileForm.subjects} onChange={(event) => setProfileForm((form) => ({ ...form, subjects: event.target.value }))} />
              <Input label="Levels" value={profileForm.levels} onChange={(event) => setProfileForm((form) => ({ ...form, levels: event.target.value }))} />
              <Input label="Hourly rate" type="number" value={profileForm.hourlyRate} onChange={(event) => setProfileForm((form) => ({ ...form, hourlyRate: event.target.value }))} />
              <Input label="Availability" value={profileForm.availability} onChange={(event) => setProfileForm((form) => ({ ...form, availability: event.target.value }))} />
              <Input label="Teaching mode" value={profileForm.teachingMode} onChange={(event) => setProfileForm((form) => ({ ...form, teachingMode: event.target.value }))} />
              <Input label="Location" value={profileForm.location} onChange={(event) => setProfileForm((form) => ({ ...form, location: event.target.value }))} />
            </>
          ) : isStudent ? (
            <>
              <Input label="Education level" value={profileForm.educationLevel} onChange={(event) => setProfileForm((form) => ({ ...form, educationLevel: event.target.value }))} />
              <Input label="Subjects interested" value={profileForm.subjects} onChange={(event) => setProfileForm((form) => ({ ...form, subjects: event.target.value }))} />
              <Input label="Preferred study time" value={profileForm.preferredStudyTime} onChange={(event) => setProfileForm((form) => ({ ...form, preferredStudyTime: event.target.value }))} />
              <Input label="Location" value={profileForm.location} onChange={(event) => setProfileForm((form) => ({ ...form, location: event.target.value }))} />
              <Input label="Guardian name" value={profileForm.guardianName} onChange={(event) => setProfileForm((form) => ({ ...form, guardianName: event.target.value }))} />
              <Input label="Guardian phone" value={profileForm.guardianPhone} onChange={(event) => setProfileForm((form) => ({ ...form, guardianPhone: event.target.value }))} />
            </>
          ) : null}
        </div>
        <label className="mt-4 block">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            {isTeacher ? 'Bio' : 'Learning goals'}
          </span>
          <textarea
            rows="5"
            value={isTeacher ? profileForm.bio : profileForm.learningGoals}
            onChange={(event) =>
              setProfileForm((form) => ({
                ...form,
                [isTeacher ? 'bio' : 'learningGoals']: event.target.value,
              }))
            }
            className="mt-2 w-full rounded-xl border border-line bg-panel px-4 py-3 text-sm text-ink outline-none"
          />
        </label>
        <Button className="mt-4" disabled={isWorking} icon={Save} onClick={saveProfile}>
          Save profile
        </Button>
      </AppCard>
      ) : null}

      <AppCard eyebrow="Security" title="Password and authentication">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Current password"
            type="password"
            leadingIcon={KeyRound}
            value={passwordForm.currentPassword}
            onChange={(event) => setPasswordForm((form) => ({ ...form, currentPassword: event.target.value }))}
          />
          <Input
            label="New password"
            type="password"
            leadingIcon={KeyRound}
            value={passwordForm.newPassword}
            onChange={(event) => setPasswordForm((form) => ({ ...form, newPassword: event.target.value }))}
          />
        </div>
        <div className="mt-4 rounded-xl border border-line bg-soft/70 px-4 py-3 text-sm text-muted-strong">
          <ShieldCheck className="mr-2 inline h-4 w-4 text-brand-700" />
          Authentication uses JWT tokens stored locally after login.
        </div>
        <Button className="mt-4" disabled={isWorking} icon={KeyRound} onClick={changePassword}>
          Change password
        </Button>
      </AppCard>
    </div>
  )
}

export default AccountSettingsPage
