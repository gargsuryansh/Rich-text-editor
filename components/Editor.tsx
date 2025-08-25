"use client";

import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Button } from "@/components/ui/button";
import { Bold, Italic } from "lucide-react";
import Placeholder from '@tiptap/extension-placeholder'

export default function Editor({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const editor = useEditor({
    extensions: [ StarterKit.configure({
    bulletList: { keepMarks: true },
    orderedList: { keepMarks: true },
  }),
  Placeholder.configure({ placeholder:"start typing...." }),
  TextAlign.configure({
    types: ['heading', 'paragraph', 'image'],
  }),
  Image.configure({
    inline: false,
    allowBase64: true, // good for prototyping. Use real hosting for production.
  }),],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <div className="space-y-2">
      <div className="flex gap-2 border p-2 rounded-md">
        <Button
          variant={editor.isActive("bold") ? "default" : "outline"}
          onClick={() => editor.chain().focus().toggleBold().run()}
          type="button"
        >
          <Bold className="w-4 h-4" />
        </Button>
        <Button
          variant={editor.isActive("italic") ? "default" : "outline"}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          type="button"
        >
          <Italic className="w-4 h-4" />
        </Button>
      </div>

      <div className="border p-4 rounded-md min-h-[150px]">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
