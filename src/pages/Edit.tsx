
import { useEffect, useState } from 'react'
import { Box, Typography, Paper, Tabs, Tab, Stack, TextField, Button, Switch, FormControlLabel, FormControl, InputLabel, Select, MenuItem, CircularProgress } from '@mui/material'
import { currentAuth, getUser, updateUser, uploadFile, User } from '../storage'
import { ContentType } from '../types'
import { useNavigate } from 'react-router-dom'

export default function Edit() {
  const auth = currentAuth()
  const navigate = useNavigate()
  useEffect(() => { if (!auth) navigate('/login') }, [auth, navigate])
  
  const [userId, setUserId] = useState('AB12CD')
  const [tab, setTab] = useState<ContentType>('Text')
  const [displayContentType, setDisplayContentType] = useState<ContentType>('Text')
  const [text, setText] = useState('')
  const [visible, setVisible] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  useEffect(() => {
    const loadUser = async () => {
      const user = await getUser(userId)
      if (user) {
        setCurrentUser(user)
        setDisplayContentType(user.ContentType)
        setText(user.Text || '')
        setVisible(user.visible ?? true)
      } else {
        setCurrentUser(null)
        setDisplayContentType('Text')
        setText('')
        setVisible(true)
      }
    }
    loadUser()
  }, [userId])

  // Real-time text saving
  useEffect(() => {
    if (!currentUser || !userId || !text.trim()) return
    
    const timeoutId = setTimeout(async () => {
      console.log('Debouncing text save:', text)
      try {
        await updateUser(userId, { Text: text })
        console.log('Text saved successfully')
        const updatedUser = await getUser(userId)
        setCurrentUser(updatedUser)
      } catch (error) {
        console.error('Error saving text:', error)
      }
    }, 500) // 500ms debounce

    return () => clearTimeout(timeoutId)
  }, [text, userId]) // Removed currentUser from dependencies

  // Real-time visibility saving
  useEffect(() => {
    if (!currentUser || !userId) return
    
    const saveVisibility = async () => {
      try {
        console.log('Saving visibility:', visible)
        await updateUser(userId, { visible })
        console.log('Visibility saved successfully')
        const updatedUser = await getUser(userId)
        setCurrentUser(updatedUser)
      } catch (error) {
        console.error('Error saving visibility:', error)
      }
    }
    
    saveVisibility()
  }, [visible, userId]) // Removed currentUser from dependencies

  // Real-time content type saving
  useEffect(() => {
    if (!currentUser || !userId) return
    
    const saveContentType = async () => {
      try {
        console.log('Saving content type:', displayContentType)
        await updateUser(userId, { ContentType: displayContentType })
        console.log('Content type saved successfully')
        const updatedUser = await getUser(userId)
        setCurrentUser(updatedUser)
      } catch (error) {
        console.error('Error saving content type:', error)
      }
    }
    
    saveContentType()
  }, [displayContentType, userId]) // Removed currentUser from dependencies

  // Immediate file upload when selected
  const onFileUpload = async (file: File, fileType: 'image' | 'video') => {
    if (!userId) return
    setUploading(true)
    
    try {
      const url = await uploadFile(file, userId, fileType)
      
      const updates: Partial<User> = {}
      if (fileType === 'image') {
        updates.ImageUrl = url
      } else {
        updates.VideoUrl = url
      }
      
      await updateUser(userId, updates)
      const updatedUser = await getUser(userId)
      setCurrentUser(updatedUser)
      
    } catch (error) {
      console.error('Error uploading file:', error)
      alert('Ошибка загрузки файла')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Paper className="card" elevation={0}>
      <Stack spacing={3}>
        <Typography variant="h5" align="center">Редактировать пользователя</Typography>

        <TextField 
          label="ID пользователя" 
          value={userId} 
          onChange={e => setUserId(e.target.value.toUpperCase())} 
        />

        {currentUser && (
          <Box sx={{ p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="body2">
              Текущий контент: {currentUser.ContentType} | Просмотров: {currentUser.Seen}
            </Typography>
          </Box>
        )}

        <FormControl fullWidth>
          <InputLabel>Что показывать посетителям</InputLabel>
          <Select
            value={displayContentType}
            label="Что показывать посетителям"
            onChange={(e) => setDisplayContentType(e.target.value as ContentType)}
          >
            <MenuItem value="Text">Текст</MenuItem>
            <MenuItem value="Image">Изображение</MenuItem>
            <MenuItem value="Video">Видео</MenuItem>
          </Select>
        </FormControl>

        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="fullWidth">
          <Tab label="Текст" value="Text" />
          <Tab label="Изображение" value="Image" />
          <Tab label="Видео" value="Video" />
        </Tabs>

        {tab === 'Text' && (
          <TextField 
            label="Текст (сохраняется автоматически)" 
            multiline 
            minRows={5} 
            value={text} 
            onChange={e => setText(e.target.value)} 
          />
        )}

        {tab === 'Image' && (
          <Stack spacing={2}>
            <Button variant="outlined" component="label" disabled={uploading}>
              {uploading ? 'Загружается...' : 'Загрузить изображение'}
              <input 
                hidden 
                type="file" 
                accept="image/*" 
                onChange={(e) => { 
                  const f = e.target.files?.[0]; 
                  if (f) onFileUpload(f, 'image') 
                }} 
              />
            </Button>
            {uploading && <CircularProgress size={24} />}
            {currentUser?.ImageUrl && (
              <Box>
                <Typography variant="body2">Загруженное изображение:</Typography>
                <img src={currentUser.ImageUrl} style={{ maxWidth: '100%', maxHeight: '300px' }} alt="current" />
              </Box>
            )}
          </Stack>
        )}

        {tab === 'Video' && (
          <Stack spacing={2}>
            <Button variant="outlined" component="label" disabled={uploading}>
              {uploading ? 'Загружается...' : 'Загрузить видео'}
              <input 
                hidden 
                type="file" 
                accept="video/*" 
                onChange={(e) => { 
                  const f = e.target.files?.[0]; 
                  if (f) onFileUpload(f, 'video') 
                }} 
              />
            </Button>
            {uploading && <CircularProgress size={24} />}
            {currentUser?.VideoUrl && (
              <Box>
                <Typography variant="body2">Загруженное видео:</Typography>
                <video src={currentUser.VideoUrl} style={{ maxWidth: '100%', maxHeight: '300px' }} controls playsInline />
              </Box>
            )}
          </Stack>
        )}

        <FormControlLabel
          control={<Switch checked={visible} onChange={e => setVisible(e.target.checked)} />}
          label="Видимый (сохраняется автоматически)"
        />
      </Stack>
    </Paper>
  )
}
