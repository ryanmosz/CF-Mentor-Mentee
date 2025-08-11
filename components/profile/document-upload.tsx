'use client'

import React, { useState, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Upload, File, FileText, Video, BarChart3, TrendingUp, Code, X, Download, Eye } from 'lucide-react'
import { mockDocuments, MockDocument } from '@/lib/mocks/documents'
import { useDemoUserContext } from '@/components/demo-user-provider'
import { toast } from 'sonner'

const DOCUMENT_TYPES = [
  { value: 'pitch-deck', label: 'Pitch Deck', icon: FileText },
  { value: 'business-plan', label: 'Business Plan', icon: File },
  { value: 'product-demo', label: 'Product Demo', icon: Video },
  { value: 'financial-projections', label: 'Financial Projections', icon: BarChart3 },
  { value: 'market-analysis', label: 'Market Analysis', icon: TrendingUp },
  { value: 'technical-spec', label: 'Technical Specification', icon: Code },
] as const

const FILE_TYPE_COLORS = {
  'pitch-deck': 'bg-blue-100 text-blue-800',
  'business-plan': 'bg-green-100 text-green-800',
  'product-demo': 'bg-purple-100 text-purple-800',
  'financial-projections': 'bg-orange-100 text-orange-800',
  'market-analysis': 'bg-red-100 text-red-800',
  'technical-spec': 'bg-gray-100 text-gray-800',
}

interface DocumentUploadProps {
  userId: string
}

export function DocumentUpload({ userId }: DocumentUploadProps) {
  const { user } = useDemoUserContext()
  const [documents, setDocuments] = useState<MockDocument[]>(() => 
    mockDocuments.getDocumentsByUser(userId)
  )
  const [showUploadForm, setShowUploadForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadForm, setUploadForm] = useState({
    fileName: '',
    fileType: '',
    fileSize: '',
    description: '',
    tags: [] as string[],
    tagInput: ''
  })

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadForm(prev => ({
        ...prev,
        fileName: file.name,
        fileSize: formatFileSize(file.size)
      }))
    }
  }, [])

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleAddTag = () => {
    if (uploadForm.tagInput.trim() && !uploadForm.tags.includes(uploadForm.tagInput.trim())) {
      setUploadForm(prev => ({
        ...prev,
        tags: [...prev.tags, prev.tagInput.trim()],
        tagInput: ''
      }))
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setUploadForm(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!uploadForm.fileName || !uploadForm.fileType) {
      toast.error('Please select a file and document type')
      return
    }

    setUploading(true)

    try {
      // Simulate file upload delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      const newDocument = mockDocuments.createDocument({
        userId,
        fileName: uploadForm.fileName,
        fileType: uploadForm.fileType as any,
        fileSize: uploadForm.fileSize,
        description: uploadForm.description,
        tags: uploadForm.tags,
        status: 'uploaded',
        downloadUrl: `https://documents.capitalfactory.com/${userId}/${Date.now()}_${uploadForm.fileName}`,
        previewUrl: `https://preview.capitalfactory.com/${userId}/${Date.now()}_preview`
      })

      setDocuments(prev => [newDocument, ...prev])
      setShowUploadForm(false)
      setUploadForm({
        fileName: '',
        fileType: '',
        fileSize: '',
        description: '',
        tags: [],
        tagInput: ''
      })
      
      toast.success('Document uploaded successfully!')
    } catch (error) {
      toast.error('Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  const getDocumentIcon = (fileType: MockDocument['fileType']) => {
    const type = DOCUMENT_TYPES.find(t => t.value === fileType)
    return type?.icon || File
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Documents & Materials
        </CardTitle>
        {user?.role === 'mentee' && (
          <Button 
            onClick={() => setShowUploadForm(!showUploadForm)}
            variant={showUploadForm ? "outline" : "default"}
          >
            {showUploadForm ? 'Cancel' : 'Upload Document'}
          </Button>
        )}
      </CardHeader>
      
      <CardContent className="space-y-6">
        {showUploadForm && user?.role === 'mentee' && (
          <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded-lg bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="file-upload">Select File</Label>
                <Input
                  id="file-upload"
                  type="file"
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.mp4,.mov,.avi"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="document-type">Document Type</Label>
                <Select value={uploadForm.fileType} onValueChange={(value) => 
                  setUploadForm(prev => ({ ...prev, fileType: value }))
                }>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="h-4 w-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={uploadForm.description}
                onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of the document content..."
                className="mt-1"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="tags">Tags</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="tags"
                  value={uploadForm.tagInput}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, tagInput: e.target.value }))}
                  placeholder="Add a tag..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                />
                <Button type="button" onClick={handleAddTag} variant="outline">
                  Add
                </Button>
              </div>
              {uploadForm.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {uploadForm.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <X 
                        className="h-3 w-3 cursor-pointer" 
                        onClick={() => handleRemoveTag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={uploading} className="flex-1">
                {uploading ? 'Uploading...' : 'Upload Document'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowUploadForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {documents.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Upload className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">No documents uploaded</h3>
            <p className="text-sm">
              {user?.role === 'mentee' 
                ? 'Upload your pitch deck, business plan, or other materials to share with mentors.'
                : 'This mentee hasn\'t uploaded any documents yet.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {documents.map((document) => {
              const IconComponent = getDocumentIcon(document.fileType)
              const typeLabel = DOCUMENT_TYPES.find(t => t.value === document.fileType)?.label || 'Document'
              
              return (
                <div 
                  key={document.id} 
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <IconComponent className="h-8 w-8 text-gray-600" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{document.fileName}</h4>
                        <Badge 
                          variant="secondary" 
                          className={FILE_TYPE_COLORS[document.fileType]}
                        >
                          {typeLabel}
                        </Badge>
                      </div>
                      {document.description && (
                        <p className="text-xs text-gray-600 mb-1">{document.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{document.fileSize}</span>
                        <span>Uploaded {formatDate(document.uploadedAt)}</span>
                        <span className="capitalize">{document.status}</span>
                      </div>
                      {document.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {document.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
