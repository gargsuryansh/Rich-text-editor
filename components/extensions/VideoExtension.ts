import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import VideoComponent from '../VideoComponent';
import type { ReactNodeViewProps } from '@tiptap/react'

export interface VideoOptions {
  inline: boolean
  allowBase64: boolean
  HTMLAttributes: Record<string, any>
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    video: {
      /**
       * Add a video
       */
      setVideo: (options: { src: string; width?: string; height?: string }) => ReturnType
      /**
       * Update video attributes
       */
      updateVideo: (options: { src?: string; width?: string; height?: string }) => ReturnType
    }
  }
};


function extractYouTubeId(url: string): string {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
  const match = url.match(regExp)
  return match && match[2].length === 11 ? match[2] : ''
}

function extractVimeoId(url: string): string {
  const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i
  const match = url.match(regExp)
  return match ? match[1] : ''
}

export const VideoExtension = Node.create<VideoOptions>({
  name: 'video',

  addOptions() {
    return {
      inline: false,
      allowBase64: false,
      HTMLAttributes: {},
    }
  },

  inline() {
    return this.options.inline
  },

  group() {
    return this.options.inline ? 'inline' : 'block'
  },

  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      width: {
        default: null,
      },
      height: {
        default: null,
      },
      controls: {
        default: true,
      },
      autoplay: {
        default: false,
      },
      loop: {
        default: false,
      },
      muted: {
        default: false,
      },
      poster: {
        default: null,
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'video[src]',
      },
      {
        tag: 'iframe[src*="youtube.com"]',
      },
      {
        tag: 'iframe[src*="youtu.be"]',
      },
      {
        tag: 'iframe[src*="vimeo.com"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const { src, width, height, controls, autoplay, loop, muted, poster } = HTMLAttributes

    // Check if it's a YouTube URL
    if (src && (src.includes('youtube.com') || src.includes('youtu.be'))) {
      const videoId = extractYouTubeId(src)
      const embedUrl = `https://www.youtube.com/embed/${videoId}`
      
      return [
        'iframe',
        mergeAttributes(this.options.HTMLAttributes, {
          src: embedUrl,
          width: width || '560',
          height: height || '315',
          frameborder: '0',
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
          allowfullscreen: 'true',
        }),
      ]
    }

    // Check if it's a Vimeo URL
    if (src && src.includes('vimeo.com')) {
      const videoId = extractVimeoId(src)
      const embedUrl = `https://player.vimeo.com/video/${videoId}`
      
      return [
        'iframe',
        mergeAttributes(this.options.HTMLAttributes, {
          src: embedUrl,
          width: width || '560',
          height: height || '315',
          frameborder: '0',
          allow: 'autoplay; fullscreen; picture-in-picture',
          allowfullscreen: 'true',
        }),
      ]
    }

    // Direct video URL
    return [
      'video',
      mergeAttributes(this.options.HTMLAttributes, {
        src,
        width: width || '560',
        height: height || '315',
        controls: controls ? 'true' : undefined,
        autoplay: autoplay ? 'true' : undefined,
        loop: loop ? 'true' : undefined,
        muted: muted ? 'true' : undefined,
        poster,
      }),
    ]
  },



  addNodeView() {

    //@ts-ignore
    return ReactNodeViewRenderer(VideoComponent)
  },

  addCommands() {
    return {
      setVideo:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          })
        },

      updateVideo:
        (options) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, options)
        },
    }
  },

//   // Helper methods
//   extractYouTubeId(url: string): string {
//     const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
//     const match = url.match(regExp)
//     return match && match[2].length === 11 ? match[2] : ''
//   },

//   extractVimeoId(url: string): string {
//     const regExp = /(?:vimeo)\.com.*(?:videos|video|channels|)\/([\d]+)/i
//     const match = url.match(regExp)
//     return match ? match[1] : ''
//   },
})