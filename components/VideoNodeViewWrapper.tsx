// VideoNodeViewWrapper.tsx
import { NodeViewProps } from '@tiptap/react'
import VideoComponent from './VideoComponent'

const VideoNodeViewWrapper = (props: NodeViewProps) => {
  const { node, updateAttributes, deleteNode, selected } = props

  

  return (
    <VideoComponent
      src={node.attrs.src}
      width={node.attrs.width}
      height={node.attrs.height}
      controls={node.attrs.controls}
      autoplay={node.attrs.autoplay}
      loop={node.attrs.loop}
      muted={node.attrs.muted}
      poster={node.attrs.poster}
      updateAttributes={updateAttributes}
      deleteNode={deleteNode}
      selected={selected}
    />
  )
}
