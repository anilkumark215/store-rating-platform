import React, { useState } from 'react'
import { FiStar } from 'react-icons/fi'

function StarRating({ 
  rating = 0, 
  onRatingChange, 
  readonly = false, 
  size = 20,
  className = '' 
}) {
  const [hover, setHover] = useState(0)

  const handleClick = (value) => {
    if (!readonly && onRatingChange) {
      onRatingChange(value)
    }
  }

  const handleMouseEnter = (value) => {
    if (!readonly) {
      setHover(value)
    }
  }

  const handleMouseLeave = () => {
    if (!readonly) {
      setHover(0)
    }
  }

  return (
    <div className={`star-rating ${className}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar
          key={star}
          size={size}
          className={`star ${
            star <= (hover || rating) ? 'filled' : 'empty'
          } ${!readonly ? 'cursor-pointer' : ''}`}
          fill={star <= (hover || rating) ? 'currentColor' : 'none'}
          onClick={() => handleClick(star)}
          onMouseEnter={() => handleMouseEnter(star)}
          onMouseLeave={handleMouseLeave}
        />
      ))}
    </div>
  )
}

export default StarRating
