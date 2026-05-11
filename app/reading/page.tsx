"use client"

import { useState, useRef, useEffect } from "react"
import { useAudioRecorder } from "@/hooks/use-audio-recorder"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Mic, Square, Play, Pause, RotateCcw, Edit2, Check } from "lucide-react"
import WaveSurfer from "wavesurfer.js"

const INITIAL_TEXT = `Effective communication is about more than just exchanging information. It's about understanding the emotion and intentions behind the information. As well as being able to clearly convey a message, you need to also listen in a way that gains the full meaning of what’s being said and makes the other person feel heard and understood.`

export default function ReadingPage() {
  const {
    isRecording,
    audioUrl,
    startRecording,
    stopRecording,
    clearRecording,
  } = useAudioRecorder()
  const [isPlaying, setIsPlaying] = useState(false)
  const [readingText, setReadingText] = useState(INITIAL_TEXT)
  const [isEditing, setIsEditing] = useState(false)
  const waveformRef = useRef<HTMLDivElement>(null)
  const wavesurferRef = useRef<WaveSurfer | null>(null)

  useEffect(() => {
    if (waveformRef.current && audioUrl) {
      if (!wavesurferRef.current) {
        wavesurferRef.current = WaveSurfer.create({
          container: waveformRef.current,
          waveColor: "#6366f1",
          progressColor: "#4f46e5",
          cursorColor: "#4f46e5",
          barWidth: 2,
          barRadius: 2,
          height: 40,
          normalize: true,
        })

        wavesurferRef.current.on("play", () => setIsPlaying(true))
        wavesurferRef.current.on("pause", () => setIsPlaying(false))
        wavesurferRef.current.on("finish", () => setIsPlaying(false))
      }

      wavesurferRef.current.load(audioUrl)
    }
  }, [audioUrl])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      wavesurferRef.current?.destroy()
    }
  }, [])

  const togglePlayback = () => {
    if (wavesurferRef.current) {
      wavesurferRef.current.playPause()
    }
  }

  const handleReset = () => {
    clearRecording()
    setIsPlaying(false)
  }

  const handleResume = () => {
    if (isPlaying) {
      wavesurferRef.current?.pause()
    }
    startRecording()
  }

  return (
    <div className="flex h-screen max-h-screen flex-col overflow-hidden bg-slate-50">
      {/* Main Content Area - Fixed, centered container */}
      <main className="flex flex-1 min-h-0 justify-center overflow-hidden px-2 py-2 md:px-4 md:py-3">
        <div className="relative flex h-full min-h-0 w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white px-3 py-4 shadow-sm transition-all md:px-6 md:py-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsEditing(!isEditing)}
            className="absolute top-4 right-4 z-10 rounded-full text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
          >
            {isEditing ? (
              <Check className="h-5 w-5" />
            ) : (
              <Edit2 className="h-4 w-4" />
            )}
          </Button>

          {/* Only this inner content scrolls */}
          <div className="mx-auto flex-1 min-h-0 w-full overflow-y-auto pr-2">
            {isEditing ? (
              <Textarea
                value={readingText}
                onChange={(e) => setReadingText(e.target.value)}
                placeholder="Paste your custom text here..."
                className="min-h-full resize-none border-none bg-white p-2 text-left text-xl leading-relaxed text-slate-800 shadow-none outline-none focus-visible:ring-0 focus-visible:ring-offset-0 w-full"
                autoFocus
              />
            ) : (
              <div className="py-4 text-left text-xl leading-relaxed font-medium whitespace-pre-wrap text-slate-700 md:text-2xl w-full">
                {readingText}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Fixed Minimal Footer */}
      <footer className="z-10 border-t border-slate-200 bg-white p-4 shadow-sm transition-all">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
          {/* Waveform Area (Compact) */}
          {audioUrl && (
            <div className="flex h-11 w-full flex-shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50 px-3">
              <div ref={waveformRef} className="w-full" />
            </div>
          )}

          {isRecording && (
            <div className="flex animate-pulse items-center gap-2 text-destructive">
              <div className="h-1.5 w-1.5 rounded-full bg-destructive" />
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase">
                Recording
              </span>
            </div>
          )}

          {/* Action Buttons (Compact) */}
          <div className="flex items-center justify-center gap-3">
            {!audioUrl && !isRecording && (
              <Button
                size="lg"
                onClick={startRecording}
                className="h-12 rounded-full bg-indigo-600 px-8 text-base font-semibold shadow-sm transition-all hover:bg-indigo-700"
              >
                <Mic className="mr-2 h-5 w-5" /> Start Recording
              </Button>
            )}

            {isRecording && (
              <Button
                size="lg"
                variant="destructive"
                onClick={stopRecording}
                className="h-12 animate-in rounded-full px-8 text-base font-semibold shadow-sm transition-all duration-200 fade-in zoom-in"
              >
                <Square className="mr-2 h-5 w-5" /> Stop & Review
              </Button>
            )}

            {audioUrl && !isRecording && (
              <div className="flex animate-in items-center gap-2 duration-300 slide-in-from-bottom-2">
                <Button
                  size="default"
                  variant="outline"
                  onClick={togglePlayback}
                  className="h-10 rounded-full border-slate-200 px-5 text-slate-600 hover:bg-slate-50"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="mr-2 h-4 w-4" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" /> Play
                    </>
                  )}
                </Button>

                <Button
                  size="default"
                  onClick={handleResume}
                  className="h-10 rounded-full bg-indigo-600 px-5 font-medium text-white hover:bg-indigo-700"
                >
                  <Mic className="mr-2 h-4 w-4" /> Resume
                </Button>

                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleReset}
                  className="h-10 w-10 rounded-full text-slate-400 hover:bg-destructive/5 hover:text-destructive"
                  title="Clear and Start Over"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  )
}
