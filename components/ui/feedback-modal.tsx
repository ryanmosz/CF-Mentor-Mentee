'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Star, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react'
import { mockFeedback } from '@/lib/mocks/feedback'
import { mockUsers } from '@/lib/mocks/users'
import { useDemoUserContext } from '@/components/demo-user-provider'
import { toast } from 'sonner'

interface FeedbackModalProps {
  isOpen: boolean
  onClose: () => void
  meetingId: string
  toUserId: string
  toUserName: string
  meetingTitle: string
}

const FEEDBACK_CATEGORIES = [
  'Technical Expertise',
  'Communication',
  'Preparation',
  'Actionable Advice',
  'Industry Knowledge',
  'Mentoring Style',
  'Problem Solving',
  'Strategic Thinking'
]

export function FeedbackModal({ 
  isOpen, 
  onClose, 
  meetingId, 
  toUserId, 
  toUserName, 
  meetingTitle 
}: FeedbackModalProps) {
  const { user } = useDemoUserContext()
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [helpful, setHelpful] = useState<boolean | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [isPublic, setIsPublic] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!user || rating === 0 || !comment.trim()) {
      toast.error('Please provide a rating and comment')
      return
    }

    setSubmitting(true)

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      mockFeedback.createFeedback({
        meetingId,
        fromUserId: user.id,
        toUserId,
        rating,
        comment: comment.trim(),
        helpful: helpful ?? true,
        categories: selectedCategories,
        isPublic,
        status: 'submitted'
      })

      toast.success('Feedback submitted successfully!')
      onClose()
      
      // Reset form
      setRating(0)
      setComment('')
      setHelpful(null)
      setSelectedCategories([])
      setIsPublic(true)
    } catch (error) {
      toast.error('Failed to submit feedback')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    )
  }

  const toUser = mockUsers.getUserById(toUserId)
  const isForMentor = toUser?.role === 'mentor'

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Provide Feedback
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Meeting Info */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-sm text-gray-900">{meetingTitle}</h3>
            <p className="text-sm text-gray-600">
              Feedback for {toUserName} ({isForMentor ? 'Mentor' : 'Mentee'})
            </p>
          </div>

          {/* Star Rating */}
          <div>
            <Label className="text-base font-medium">Overall Rating *</Label>
            <div className="flex items-center gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star 
                    className={`h-8 w-8 ${
                      star <= (hoverRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-gray-600">
                {rating > 0 && (
                  rating === 5 ? 'Excellent' :
                  rating === 4 ? 'Very Good' :
                  rating === 3 ? 'Good' :
                  rating === 2 ? 'Fair' : 'Poor'
                )}
              </span>
            </div>
          </div>

          {/* Helpful Toggle */}
          <div>
            <Label className="text-base font-medium">Was this session helpful?</Label>
            <div className="flex items-center gap-4 mt-2">
              <button
                type="button"
                onClick={() => setHelpful(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                  helpful === true 
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ThumbsUp className="h-4 w-4" />
                Yes, very helpful
              </button>
              <button
                type="button"
                onClick={() => setHelpful(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                  helpful === false 
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <ThumbsDown className="h-4 w-4" />
                Could be improved
              </button>
            </div>
          </div>

          {/* Categories */}
          <div>
            <Label className="text-base font-medium">What stood out? (Optional)</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {FEEDBACK_CATEGORIES.map((category) => (
                <label 
                  key={category}
                  className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-50"
                >
                  <Checkbox
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => handleCategoryToggle(category)}
                  />
                  <span className="text-sm">{category}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <Label htmlFor="comment" className="text-base font-medium">
              Your Feedback *
            </Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                isForMentor 
                  ? "Share what you learned, how the mentor helped, and any suggestions for future sessions..."
                  : "Share your thoughts on the mentee's preparation, engagement, and progress..."
              }
              className="mt-2 min-h-[120px]"
              maxLength={1000}
            />
            <div className="text-xs text-gray-500 mt-1">
              {comment.length}/1000 characters
            </div>
          </div>

          {/* Privacy Setting */}
          <div className="flex items-center gap-2 p-4 bg-blue-50 rounded-lg">
            <Checkbox
              id="public"
              checked={isPublic}
              onCheckedChange={(checked) => setIsPublic(checked as boolean)}
            />
            <label htmlFor="public" className="text-sm text-blue-900">
              Make this feedback visible to other users (recommended)
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={handleSubmit}
              disabled={submitting || rating === 0 || !comment.trim()}
              className="flex-1"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
