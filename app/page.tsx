'use client'

import { useState } from 'react'
import RichTextEditor from '@/components/ui/RichTextEditor'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function RichTextExample() {
  const [content, setContent] = useState('')
  const [savedContent, setSavedContent] = useState('')

  const handleSave = () => {
    setSavedContent(content)
    console.log('Saved content:', content)
  }

  const handleClear = () => {
    setContent('')
    setSavedContent('')
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Title */}
      <div className="text-center">
        <h1 className="text-3xl font-bold">Rich Text Editor</h1>
        <p className="text-muted-foreground mt-2">
          Built with Next.js, Shadcn UI, and Tiptap
        </p>
      </div>

      {/* Editor Card */}
      <Card>
        <CardHeader>
          <CardTitle>Editor</CardTitle>
          <CardDescription>
            Create and format your content using the editor below
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <RichTextEditor
            content={content}
            onChange={setContent}
            placeholder="Start writing your content here..."
            className="w-full"
          />

          <div className="flex gap-2">
            <Button onClick={handleSave}>Save Content</Button>
            <Button variant="outline" onClick={handleClear}>
              Clear Editor
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* HTML Output */}
      {savedContent && (
        <Card>
          <CardHeader>
            <CardTitle>Saved HTML</CardTitle>
            <CardDescription>
              Raw HTML output from the editor
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted p-4 rounded-md">
              <pre className="text-xs overflow-auto whitespace-pre-wrap">
                {savedContent}
              </pre>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rendered Preview */}
      {savedContent && (
        <Card>
          <CardHeader>
            <CardTitle>Rendered Preview</CardTitle>
            <CardDescription>
              This is how your content appears visually
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className="prose prose-sm sm:prose-base max-w-none"
              dangerouslySetInnerHTML={{ __html: savedContent }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
