
export type ContentType = 'Image' | 'Text' | 'Video'

export interface User {
  id: string
  userName: string
  ContentType: ContentType
  Password: string
  Seen: number
  Text: string
  ImageUrl?: string // Firebase Storage URL for images
  VideoUrl?: string // Firebase Storage URL for videos
  visible?: boolean
  updatedAt?: string
}

// Keep this for backward compatibility if needed
export interface ShirtContent {
  code: string
  type: ContentType
  text?: string
  imageDataUrl?: string
  videoDataUrl?: string
  visible: boolean
  views: number
  updatedAt: string // ISO
  ownerUserId?: string
}
