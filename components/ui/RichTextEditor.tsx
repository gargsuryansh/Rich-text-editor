// components/ui/rich-text-editor.tsx
'use client'
import ResizableImage from '../extensions/ResizableImage';
import { VideoExtension } from '../extensions/VideoExtension';
import { NodeSelection } from '@tiptap/pm/state';
import { useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import ImageExtension from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Toggle } from '@/components/ui/toggle'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ImageIcon,
  Upload,
  Link,
  Underline as UnderlineIcon,
  Video,
  Youtube,
  Play,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useRef } from 'react'

interface RichTextEditorProps {
  content?: string
  onChange?: (content: string) => void
  placeholder?: string
  className?: string
  editable?: boolean
  onImageUpload?: (file: File) => Promise<string> // Returns image URL
}

const RichTextEditor = ({
  content = '',
  onChange,
  placeholder = 'Start typing...',
  className,
  editable = true,
  onImageUpload,
}: RichTextEditorProps) => {
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false)
  const [isVideoDialogOpen, setIsVideoDialogOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [videoWidth, setVideoWidth] = useState('560')
  const [videoHeight, setVideoHeight] = useState('315')
  const [isUploading, setIsUploading] = useState(false)
  const [selectedImageNode, setSelectedImageNode] = useState<any>(null);
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [imageWidthInput, setImageWidthInput] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const editor = useEditor({
    extensions: [
      ResizableImage.configure({
        inline: false,
        allowBase64: true,
      }),
      VideoExtension.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: {
          class: 'rounded-lg',
        },
      }),
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: 'max-w-full h-auto rounded-lg',
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Underline,
    ],
    content,
    editable,
    immediatelyRender: false, // Fix for SSR hydration issues
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl mx-auto focus:outline-none',
          'min-h-[200px] p-4 border-none'
        ),
      },
      handleDrop: (view, event) => {
        const hasFiles = event.dataTransfer?.files?.length
        if (hasFiles) {
          event.preventDefault()
          const file = event.dataTransfer.files[0]
          if (file.type.includes('image/')) {
            handleImageUpload(file);
          }
        }
        return false
      },
      handlePaste: (view, event) => {
        const hasFiles = event.clipboardData?.files?.length
        if (hasFiles) {
          event.preventDefault()
          const file = event.clipboardData.files[0]
          if (file.type.includes('image/')) {
            handleImageUpload(file)
          }
        }
        return false
      },
    },
  })

  useEffect(() => {
    if (!editor) return;
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }

    const updateSelectedImage = () => {
      const { state } = editor;
      const { selection } = state;
      let node = null;

      if (selection instanceof NodeSelection && selection.node.type.name === 'image') {
        node = selection.node;
      } else {
        const possibleNode = state.doc.nodeAt(selection.from);
        if (possibleNode?.type.name === 'image') {
          node = possibleNode;
        }
      }

      if (node) {
        setSelectedImageNode(node.attrs);
      } else {
        setSelectedImageNode(null);
        setIsEditingImage(false); // hide controls if image is deselected
      }
    };

    editor.on('selectionUpdate', updateSelectedImage);
    updateSelectedImage();

    return () => {
      editor.off('selectionUpdate', updateSelectedImage);
    };

  }, [content, editor])

  if (!editor) {
    return null
  }

  // Image handling functions
  const handleImageUpload = async (file: File) => {
    if (!onImageUpload) {
      // Fallback: create object URL for local preview
      const url = URL.createObjectURL(file)
      editor.chain().focus().setImage({ src: url }).run()
      setIsImageDialogOpen(false)
      return
    }

    setIsUploading(true)
    try {
      const url = await onImageUpload(file)
      editor.chain().focus().setImage({ src: url }).run()
      setIsImageDialogOpen(false)
    } catch (error) {
      console.error('Image upload failed:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.includes('image/')) {
      handleImageUpload(file)
    }
  }

  const handleImageUrlSubmit = () => {
    if (!imageUrl.trim()) {
      alert("Please enter an image URL.")
      return
    }

    // Validate the image URL with a browser-native Image
    const testImg = new window.Image()
    testImg.onload = () => {
      editor
        ?.chain()
        .focus()
        .setImage({ src: imageUrl.trim() })
        .run()

      setImageUrl('')
      setIsImageDialogOpen(false)
    }

    testImg.onerror = () => {
      alert("Could not load image. Please check the URL.")
    }

    testImg.src = imageUrl.trim()
  }

  // Video handling functions
  const validateVideoUrl = (url: string): boolean => {
    if (!url.trim()) return false
    
    // Check for YouTube URLs
    if (url.includes('youtube.com') || url.includes('youtu.be')) return true
    
    // Check for Vimeo URLs
    if (url.includes('vimeo.com')) return true
    
    // Check for direct video URLs (common video extensions)
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.wmv', '.flv', '.m4v']
    const hasVideoExtension = videoExtensions.some(ext => url.toLowerCase().includes(ext))
    if (hasVideoExtension) return true
    
    // Check for common video hosting patterns
    if (url.includes('video') || url.includes('stream')) return true
    
    return false
  }

  const handleVideoUrlSubmit = () => {
    if (!videoUrl.trim()) {
      alert("Please enter a video URL.")
      return
    }

    if (!validateVideoUrl(videoUrl)) {
      alert("Please enter a valid video URL (YouTube, Vimeo, or direct video link).")
      return
    }

    editor
      ?.chain()
      .focus()
      .setVideo({ 
        src: videoUrl.trim(),
        width: videoWidth || '560',
        height: videoHeight || '315',
      })
      .run()

    setVideoUrl('')
    setVideoWidth('560')
    setVideoHeight('315')
    setIsVideoDialogOpen(false)
  }

  const ToolbarButton = ({ 
    onClick, 
    isActive, 
    children, 
    disabled = false 
  }: {
    onClick: () => void
    isActive?: boolean
    children: React.ReactNode
    disabled?: boolean
  }) => (
    <Toggle
      size="sm"
      pressed={isActive}
      onPressedChange={onClick}
      disabled={disabled}
      className="h-8 w-8 p-0"
    >
      {children}
    </Toggle>
  )

  return (
    <div className={cn('border border-border rounded-lg overflow-hidden', className)}>
      {/* Toolbar */}
      <div className="border-b border-border p-2 flex flex-wrap items-center gap-1">
        {/* Text Formatting */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
        >
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
        >
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive('strike')}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
        >
          <UnderlineIcon className="h-4 w-4" />
        </ToolbarButton>

        <Separator orientation="vertical" className="h-6" />

        {/* Text Alignment */}
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          isActive={editor.isActive({ textAlign: 'left' })}
        >
          <AlignLeft className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          isActive={editor.isActive({ textAlign: 'center' })}
        >
          <AlignCenter className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          isActive={editor.isActive({ textAlign: 'right' })}
        >
          <AlignRight className="h-4 w-4" />
        </ToolbarButton>

        <Separator orientation="vertical" className="h-6" />

        {/* Media Upload */}
        <Dialog open={isImageDialogOpen} onOpenChange={setIsImageDialogOpen}>
          <DialogTrigger asChild>
            <Toggle
              size="sm"
              className="h-8 w-8 p-0"
              disabled={isUploading}
            >
              <ImageIcon className="h-4 w-4" />
            </Toggle>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Insert Image</DialogTitle>
              <DialogDescription>
                Upload an image file or enter an image URL
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                  disabled={isUploading}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {isUploading ? 'Uploading...' : 'Upload Image'}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Or
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <Input
                  placeholder="Enter image URL..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleImageUrlSubmit()
                    }
                  }}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsImageDialogOpen(false)
                  setImageUrl('')
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleImageUrlSubmit}
                disabled={!imageUrl.trim()}
              >
                Insert Image
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Video Upload */}
        <Dialog open={isVideoDialogOpen} onOpenChange={setIsVideoDialogOpen}>
          <DialogTrigger asChild>
            <Toggle
              size="sm"
              className="h-8 w-8 p-0"
            >
              <Video className="h-4 w-4" />
            </Toggle>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Insert Video</DialogTitle>
              <DialogDescription>
                Add YouTube, Vimeo, or direct video URL
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Input
                  placeholder="Enter video URL..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleVideoUrlSubmit()
                    }
                  }}
                />
                <div className="text-xs text-muted-foreground">
                  Supports: YouTube, Vimeo, MP4, WebM, and other video formats
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Width</label>
                  <Input
                    placeholder="560"
                    value={videoWidth}
                    onChange={(e) => setVideoWidth(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Height</label>
                  <Input
                    placeholder="315"
                    value={videoHeight}
                    onChange={(e) => setVideoHeight(e.target.value)}
                  />
                </div>
              </div>

              {/* Quick Size Presets */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Quick Sizes:</label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVideoWidth('560')
                      setVideoHeight('315')
                    }}
                  >
                    560×315
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVideoWidth('640')
                      setVideoHeight('360')
                    }}
                  >
                    640×360
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVideoWidth('854')
                      setVideoHeight('480')
                    }}
                  >
                    854×480
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setVideoWidth('100%')
                      setVideoHeight('400')
                    }}
                  >
                    Full Width
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsVideoDialogOpen(false)
                  setVideoUrl('')
                  setVideoWidth('560')
                  setVideoHeight('315')
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleVideoUrlSubmit}
                disabled={!videoUrl.trim()}
              >
                <Play className="h-4 w-4 mr-2" />
                Insert Video
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Separator orientation="vertical" className="h-6" />

        {/* Headings */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          isActive={editor.isActive('heading', { level: 1 })}
        >
          <Heading1 className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive('heading', { level: 2 })}
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive('heading', { level: 3 })}
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>

        <Separator orientation="vertical" className="h-6" />

        {/* Lists */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
        >
          <List className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>

        <Separator orientation="vertical" className="h-6" />

        {/* Quote */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
        >
          <Quote className="h-4 w-4" />
        </ToolbarButton>

        <Separator orientation="vertical" className="h-6" />

        {/* Undo/Redo */}
        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo className="h-4 w-4" />
        </ToolbarButton>
        
        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* Editor Content */}
      <div className="min-h-[200px]">
        <EditorContent 
          editor={editor} 
          className="focus-within:outline-none"
        />

        {/* Image Editing Controls */}
        {editor && selectedImageNode && (
          <>
            {!isEditingImage ? (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setIsEditingImage(true)}
              >
                Edit Image
              </Button>
            ) : (
              <div className="flex flex-wrap gap-2 py-4">
                <Button onClick={() => editor.chain().focus().updateAttributes('image', { class: 'float-left' }).run()}>
                  Align Left
                </Button>
                <Button onClick={() => editor.chain().focus().updateAttributes('image', { class: 'mx-auto' }).run()}>
                  Align Center
                </Button>
                <Button onClick={() => editor.chain().focus().updateAttributes('image', { class: 'float-right' }).run()}>
                  Align Right
                </Button>
                <Button
                  onClick={() => {
                    const currentWidth = selectedImageNode?.width;
                    const newWidth = currentWidth === '100%' ? 'auto' : '100%';
                    editor.chain().focus().updateAttributes('image', { width: newWidth }).run();
                  }}
                >
                   Full Width
                </Button>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 300px or 75%"
                    onChange={(e) => setImageWidthInput(e.target.value)}
                    value={imageWidthInput}
                    className="border px-2 py-1 rounded w-36 text-sm"
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      editor.chain().focus().updateAttributes('image', {
                        width: imageWidthInput.trim() || null,
                      }).run();
                      setImageWidthInput('');
                    }}
                  >
                    Apply Width
                  </Button>
                </div>

                <Button
                  className='bg-green-600 hover:bg-green-800'
                  variant="destructive"
                  onClick={() => setIsEditingImage(false)}
                >
                  Done Editing
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default RichTextEditor