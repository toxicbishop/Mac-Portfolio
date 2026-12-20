import React, { useEffect, useRef, useState } from 'react'
import './LockScreen.scss'
import { assetUrl } from '@/lib/utils'

export const DEMO_PASSCODE = '1234'

interface LockScreenProps {
  onUnlock: () => void
  onShutDown: () => void
  onRestart: () => void
  isWifiConnected: boolean
}

interface LockTimeState {
  dateLabel: string
  timeDigits: string
  period: string
}

function getFormattedLockTime(): LockTimeState {
  const now = new Date()
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
  const timeFull = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  const [timeDigits = '', period = ''] = timeFull.split(' ')
  return { dateLabel, timeDigits, period }
}

const LockScreen: React.FC<LockScreenProps> = ({
  onUnlock,
  onShutDown,
  onRestart,
  isWifiConnected,
}) => {
  const [timeState, setTimeState] = useState<LockTimeState>(getFormattedLockTime)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [isShaking, setIsShaking] = useState(false)
  const [isUnlocking, setIsUnlocking] = useState(false)
  const [isSleeping, setIsSleeping] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeState(getFormattedLockTime())
    }, 1000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!isSleeping && !isUnlocking) {
      const isTouch = window.matchMedia('(pointer: coarse)').matches
      if (!isTouch) {
        inputRef.current?.focus()
      }
    }
  }, [isSleeping, isUnlocking])

  useEffect(() => {
    if (!isSleeping) return

    const handleWakeKey = (e: KeyboardEvent) => {
      e.preventDefault()
      setIsSleeping(false)
    }

    window.addEventListener('keydown', handleWakeKey)
    return () => window.removeEventListener('keydown', handleWakeKey)
  }, [isSleeping])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isUnlocking) return

    if (password.trim() === DEMO_PASSCODE) {
      setErrorMsg('')
      setIsUnlocking(true)
      window.setTimeout(() => {
        onUnlock()
      }, 320)
    } else {
      setErrorMsg(`Incorrect passcode. Hint: ${DEMO_PASSCODE}`)
      setIsShaking(true)
      setPassword('')
      window.setTimeout(() => {
        setIsShaking(false)
        inputRef.current?.focus()
      }, 500)
    }
  }

  return (
    <div
      className={`lock-screen${isUnlocking ? ' lock-screen--unlocking' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Lock Screen"
    >
      {/* Wallpaper + theme-synced shader backdrop */}
      <img
        src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85"
        alt=""
        aria-hidden="true"
        className="lock-wallpaper"
      />
      <div className="lock-vignette" aria-hidden="true" />
      <div className="lock-shader-bg" aria-hidden="true">
        <div className="lock-shader-stripes" />
      </div>
      <div className="lock-glass-layer" aria-hidden="true" />

      {/* Top Status Cluster */}
      <header className="lock-status-bar">
        <div className="lock-status-pill" title={isWifiConnected ? 'Wi-Fi Connected' : 'Wi-Fi Off'}>
          <img
            src={assetUrl('nav-icons/wifi.svg')}
            alt="Wi-Fi"
            className={`lock-wifi-icon${isWifiConnected ? '' : ' is-off'}`}
          />
          <span>{isWifiConnected ? 'toxicbishop-5G' : 'Offline'}</span>
        </div>

        <div className="lock-status-pill" aria-label="Battery 100%">
          <svg
            viewBox="0 0 28 14"
            fill="none"
            className="lock-battery-icon"
            aria-hidden="true"
          >
            <rect
              x="1"
              y="1.5"
              width="22"
              height="11"
              rx="3"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeOpacity="0.85"
            />
            <rect x="3" y="3.5" width="18" height="7" rx="1.5" fill="currentColor" />
            <path
              d="M25 5v4a1.5 1.5 0 0 0 0-4Z"
              fill="currentColor"
              fillOpacity="0.65"
            />
          </svg>
          <span>100%</span>
        </div>
      </header>

      {/* macOS Sonoma-style Top Clock & Date */}
      <section className="lock-clock-section" aria-live="polite">
        <p className="lock-date">{timeState.dateLabel}</p>
        <div className="lock-time-row">
          <h1 className="lock-time">{timeState.timeDigits}</h1>
          {timeState.period && <span className="lock-period">{timeState.period}</span>}
        </div>
      </section>

      {/* Bottom User Profile & Passcode Form */}
      <section className="lock-auth-section">
        <div className="lock-avatar-wrap">
          <img src={assetUrl('favicon.svg')} alt="Pranav Arun avatar" className="lock-avatar" />
        </div>

        <div className="lock-user-meta">
          <h2 className="lock-username">Pranav Arun</h2>
          <p className="lock-handle">@toxicbishop</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className={`lock-form${isShaking ? ' lock-form--shake' : ''}${errorMsg ? ' lock-form--error' : ''}`}
          noValidate
        >
          <div className="lock-input-pill">
            <input
              ref={inputRef}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errorMsg) setErrorMsg('')
              }}
              placeholder="Enter Passcode"
              aria-label="Enter Passcode"
              autoComplete="off"
              spellCheck={false}
              className="lock-input"
            />

            <button
              type="button"
              className="lock-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide passcode' : 'Show passcode'}
              title={showPassword ? 'Hide passcode' : 'Show passcode'}
            >
              {showPassword ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>

            <button
              type="submit"
              className="lock-submit-btn"
              aria-label="Unlock"
              title="Unlock"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>

          <p className={`lock-hint${errorMsg ? ' is-error' : ''}`} role="status">
            {errorMsg || `Hint: Passcode is ${DEMO_PASSCODE}`}
          </p>
        </form>
      </section>

      {/* Bottom Quick Power Controls */}
      <footer className="lock-power-bar">
        <button
          type="button"
          className="lock-power-action"
          onClick={() => setIsSleeping(true)}
        >
          <span className="lock-power-circle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a8.5 8.5 0 1 0 9.5 9.5Z" />
            </svg>
          </span>
          <span>Sleep</span>
        </button>

        <button
          type="button"
          className="lock-power-action"
          onClick={onRestart}
        >
          <span className="lock-power-circle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
          </span>
          <span>Restart</span>
        </button>

        <button
          type="button"
          className="lock-power-action"
          onClick={onShutDown}
        >
          <span className="lock-power-circle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
              <line x1="12" y1="2" x2="12" y2="12" />
            </svg>
          </span>
          <span>Shut Down</span>
        </button>
      </footer>

      {/* Sleep Overlay */}
      {isSleeping && (
        <div
          className="lock-sleep-overlay"
          onClick={() => setIsSleeping(false)}
          role="button"
          tabIndex={0}
          aria-label="Wake from sleep"
        >
          <p className="lock-sleep-hint">Click or press any key to wake</p>
        </div>
      )}
    </div>
  )
}

export default LockScreen
