// components/VideoComponent.tsx
import React, { useState, useRef, useEffect } from 'react'
import { NodeViewWrapper, NodeViewProps } from '@tiptap/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  RotateCcw,
  Settings,
  Trash2,
  Edit3,
  Check,
  X,
  ExternalLink,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface VideoComponentProps extends NodeViewProps {
  //node: {
    attrs: {
      src: string
      width?: string
      height?: string
      controls?: boolean
      autoplay?: boolean
      loop?: boolean
      muted?: boolean
      poster?: string
      isSelectedExternally?: boolean
    }
 // }
}

// export interface VideoComponentProps {
//   src: string
//   width?: string
//   height?: string
//   controls?: boolean
//   autoplay?: boolean
//   loop?: boolean
//   muted?: boolean
//   poster?: string
//   updateAttributes: (attributes: Record<string, any>) => void
//   deleteNode: () => void
//   selected: boolean
// }

const VideoComponent: React.FC<VideoComponentProps> = ({
  node,
  updateAttributes,
  deleteNode,
  selected,
}) => {
  const { src, width, height, controls, autoplay, loop, muted, poster } = node.attrs
  
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(muted || false)
  const [volume, setVolume] = useState(1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editUrl, setEditUrl] = useState(src)
  const [editWidth, setEditWidth] = useState(width || '560')
  const [editHeight, setEditHeight] = useState(height || '315')
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  // Determine video type
  const isYouTube = src?.includes('youtube.com') || src?.includes('youtu.be')
  const isVimeo = src?.includes('vimeo.com')
  const isDirectVideo = src && !isYouTube && !isVimeo

  // Extract video ID for embeds
  const getYouTubeId = (url: string): string => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    return match && match[2].length === 11 ? match[2] : ''
  }

  const getVimeoId = (url: string): string => {
    const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i
    const match = url.match(regExp)
    return match ? match[1] : ''
  }

  const getEmbedUrl = (url: string): string => {
    if (isYouTube) {
      const videoId = getYouTubeId(url)
      return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&controls=${controls ? 1 : 0}&autoplay=${autoplay ? 1 : 0}&loop=${loop ? 1 : 0}&mute=${muted ? 1 : 0}`
    }
    if (isVimeo) {
      const videoId = getVimeoId(url)
      return `https://player.vimeo.com/video/${videoId}?autoplay=${autoplay ? 1 : 0}&loop=${loop ? 1 : 0}&muted=${muted ? 1 : 0}`
    }
    return url
  }

  // Video control handlers for direct videos
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
      updateAttributes({ muted: !isMuted })
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (videoRef.current) {
      videoRef.current.volume = newVolume
    }
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value)
    setCurrentTime(newTime)
    if (videoRef.current) {
      videoRef.current.currentTime = newTime
    }
  }

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const handleSaveEdit = () => {
    updateAttributes({
      src: editUrl,
      width: editWidth,
      height: editHeight,
    })
    setIsEditing(false)
  }

  const handleCancelEdit = () => {
    setEditUrl(src)
    setEditWidth(width || '560')
    setEditHeight(height || '315')
    setIsEditing(false)
  }

  const openInNewTab = () => {
    if (src) {
      window.open(src, '_blank')
    }
  }

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.addEventListener('timeupdate', handleTimeUpdate)
      videoRef.current.addEventListener('loadedmetadata', handleLoadedMetadata)
      
      return () => {
        if (videoRef.current) {
          videoRef.current.removeEventListener('timeupdate', handleTimeUpdate)
          videoRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata)
        }
      }
    }
  }, [])

  if (!src) {
    return (
      <NodeViewWrapper className="video-component">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
          <p className="text-gray-500">No video source provided</p>
        </div>
      </NodeViewWrapper>
    )
  }

  return (
    <NodeViewWrapper className={cn("video-component my-4", selected && "ring-2 ring-blue-500 ring-offset-2 rounded-lg")}>
      <div className="relative group">
        {/* Editing Mode */}
        {isEditing ? (
          <div className="border rounded-lg p-4 bg-gray-50 space-y-4">
            <h4 className="font-medium">Edit Video</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Video URL</label>
                <Input
                  value={editUrl}
                  onChange={(e) => setEditUrl(e.target.value)}
                  placeholder="Enter YouTube, Vimeo, or direct video URL"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Width</label>
                  <Input
                    value={editWidth}
                    onChange={(e) => setEditWidth(e.target.value)}
                    placeholder="560"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Height</label>
                  <Input
                    value={editHeight}
                    onChange={(e) => setEditHeight(e.target.value)}
                    placeholder="315"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSaveEdit} size="sm">
                <Check className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button onClick={handleCancelEdit} variant="outline" size="sm">
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Video Display */}
            <div className="video-container" style={{ width: width || '560px', maxWidth: '100%' }}>
              {isDirectVideo ? (
                <video
                  ref={videoRef}
                  src={src}
                  width={width || '560'}
                  height={height || '315'}
                  controls={controls && showControls}
                  autoPlay={autoplay}
                  loop={loop}
                  muted={muted}
                  poster={poster}
                  className="w-full rounded-lg"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
              ) : (
                <iframe
                  ref={iframeRef}
                  src={getEmbedUrl(src)}
                  width={width || '560'}
                  height={height || '315'}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full rounded-lg"
                />
              )}
            </div>

            {/* Custom Controls for Direct Videos */}
            {isDirectVideo && showControls && (
              <div className="bg-black/80 text-white p-3 rounded-b-lg space-y-2">
                <div className="flex items-center gap-3">
                  <Button
                    onClick={togglePlay}
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20 p-1 h-8 w-8"
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  
                  <div className="flex-1">
                    <input
                      type="range"
                      min="0"
                      max={duration || 0}
                      value={currentTime}
                      onChange={handleSeek}
                      className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  
                  <span className="text-xs font-mono">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <Button
                    onClick={toggleMute}
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20 p-1 h-8 w-8"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                  
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            )}

            {/* Editor Controls */}
            {selected && (
              <div className="absolute top-2 right-2 bg-white rounded-lg shadow-lg border p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-1">
                  <Button
                    onClick={() => setIsEditing(true)}
                    size="sm"
                    variant="ghost"
                    title="Edit video"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  
                  <Button
                    onClick={() => setShowControls(!showControls)}
                    size="sm"
                    variant="ghost"
                    title="Toggle controls"
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  
                  {!isDirectVideo && (
                    <Button
                      onClick={openInNewTab}
                      size="sm"
                      variant="ghost"
                      title="Open in new tab"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                  
                  <Separator orientation="vertical" className="h-4" />
                  
                  <Button
                    onClick={deleteNode}
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Delete video"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Video Info */}
            <div className="mt-2 text-sm text-gray-600 flex items-center justify-between">
              <span>
                {isYouTube && "📺 YouTube"}
                {isVimeo && "🎬 Vimeo"}
                {isDirectVideo && "🎥 Direct Video"}
                {" • "}
                {width || '560'}x{height || '315'}
              </span>
              
              {isDirectVideo && (
                <span className="text-xs">
                  Controls: {showControls ? 'Visible' : 'Hidden'}
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </NodeViewWrapper>
  )
}

export default VideoComponent