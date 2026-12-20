import React from 'react'
import './resume.scss'
import Macwindow from './MacWindow'
import { assetUrl } from '@/lib/utils'

interface ResumeProps {
  setWindowsState: React.Dispatch<React.SetStateAction<{
    github: boolean
    gitlab: boolean
    note: boolean
    spotify: boolean
    cli: boolean
  }>>
  windowName: string
}

const Resume: React.FC<ResumeProps> = ({ setWindowsState, windowName }) => {
  return (
    <Macwindow setWindowsState={setWindowsState} windowName={windowName}>
      <div className="resume">
        <embed src={assetUrl('resume.pdf')} />
      </div>
    </Macwindow>
  )
}

export default Resume
