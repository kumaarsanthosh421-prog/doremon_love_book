"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export default function RichEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: { class: "rich min-h-[120px] px-4 py-2 focus:outline-none" },
    },
  });

  if (!editor) return <div className="min-h-[160px] rounded-xl border border-bubble-100 bg-white" />;

  const Btn = ({
    label,
    active,
    onClick,
  }: {
    label: string;
    active?: boolean;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-2.5 py-1 text-sm ${
        active ? "bg-bubble-500 text-white" : "hover:bg-bubble-50"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-bubble-100 bg-white">
      <div className="flex flex-wrap gap-1 border-b border-bubble-100 bg-bubble-50/50 p-1.5">
        <Btn label="B" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} />
        <Btn label="I" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()} />
        <Btn label="H" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
        <Btn label="• List" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} />
        <Btn label="1. List" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
        <Btn label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
        <Btn label="Undo" onClick={() => editor.chain().focus().undo().run()} />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
