import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../firebase'
import { doc, getDoc, updateDoc, deleteDoc, Timestamp } from 'firebase/firestore'
import { ref, deleteObject, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '../firebase'
import { useModal } from '../hooks/useModal'
import Modal from '../components/Modal'
import './BoardDetailPage.css'

export default function BoardDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentUser, userInfo } = useAuth()
  
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({ title: '', content: '' })
  const [newImages, setNewImages] = useState([])
  const [removedImages, setRemovedImages] = useState([])
  
  const { modal, showAlert, showConfirm, hideModal } = useModal()

  useEffect(() => {
    fetchPost()
  }, [id])

  const fetchPost = async () => {
    try {
      const postDoc = await getDoc(doc(db, 'posts', id))
      if (postDoc.exists()) {
        const postData = { id: postDoc.id, ...postDoc.data() }
        setPost(postData)
        setEditData({
          title: postData.title,
          content: postData.content
        })
        
        // 조회수 증가
        await updateDoc(doc(db, 'posts', id), {
          views: (postData.views || 0) + 1
        })
      } else {
        setError('게시글을 찾을 수 없습니다.')
      }
    } catch (error) {
      setError('게시글을 불러오는데 실패했습니다: ' + error.message)
    }
    setLoading(false)
  }

  const handleEdit = () => {
    setIsEditing(true)
    setNewImages([])
    setRemovedImages([])
  }

  const handleEditChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    })
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    if (files.length > 5) {
      showAlert('이미지는 최대 5개까지 업로드할 수 있습니다.', 'warning')
      return
    }
    setNewImages(files)
  }

  const removeExistingImage = (imageUrl) => {
    setRemovedImages([...removedImages, imageUrl])
  }

  const removeNewImage = (index) => {
    const newImagesList = newImages.filter((_, i) => i !== index)
    setNewImages(newImagesList)
  }

  const uploadNewImages = async () => {
    const uploadPromises = newImages.map(async (image) => {
      const imageRef = ref(storage, `posts/${Date.now()}_${image.name}`)
      const snapshot = await uploadBytes(imageRef, image)
      return await getDownloadURL(snapshot.ref)
    })
    
    return await Promise.all(uploadPromises)
  }

  const deleteRemovedImages = async () => {
    const deletePromises = removedImages.map(async (imageUrl) => {
      try {
        const imageRef = ref(storage, imageUrl)
        await deleteObject(imageRef)
      } catch (error) {
        console.error('이미지 삭제 실패:', error)
      }
    })
    
    await Promise.all(deletePromises)
  }

  const handleSave = async () => {
    if (!editData.title.trim() || !editData.content.trim()) {
      showAlert('제목과 내용을 입력해주세요.', 'warning')
      return
    }

    try {
      // 새로운 이미지 업로드
      let newImageUrls = []
      if (newImages.length > 0) {
        newImageUrls = await uploadNewImages()
      }

      // 기존 이미지에서 제거된 이미지들을 제외하고 새로운 이미지들을 추가
      const remainingImages = post.images.filter(img => !removedImages.includes(img))
      const finalImages = [...remainingImages, ...newImageUrls]

      // 제거된 이미지들을 Storage에서 삭제
      if (removedImages.length > 0) {
        await deleteRemovedImages()
      }

      // Firestore 업데이트
      await updateDoc(doc(db, 'posts', id), {
        title: editData.title.trim(),
        content: editData.content.trim(),
        images: finalImages,
        updatedAt: Timestamp.now()
      })
      
      setPost({
        ...post,
        title: editData.title.trim(),
        content: editData.content.trim(),
        images: finalImages,
        updatedAt: Timestamp.now()
      })
      setIsEditing(false)
      setNewImages([])
      setRemovedImages([])
      showAlert('게시글이 수정되었습니다.', 'success')
    } catch (error) {
      showAlert('게시글 수정에 실패했습니다: ' + error.message, 'error')
    }
  }

  const handleDelete = () => {
    showConfirm(
      '정말로 이 게시글을 삭제하시겠습니까?\n삭제된 게시글과 이미지는 복구할 수 없습니다.',
      async () => {
        try {
      // 이미지가 있다면 Storage에서도 삭제
      if (post.images && post.images.length > 0) {
        const deleteImagePromises = post.images.map(async (imageUrl) => {
          try {
            // 이미지 URL에서 파일 경로 추출
            const imageRef = ref(storage, imageUrl)
            await deleteObject(imageRef)
          } catch (error) {
            console.error('이미지 삭제 실패:', error)
            // 이미지 삭제 실패해도 게시글 삭제는 계속 진행
          }
        })
        
        await Promise.all(deleteImagePromises)
      }

          // Firestore에서 게시글 삭제
          await deleteDoc(doc(db, 'posts', id))
          showAlert('게시글이 삭제되었습니다.', 'success')
          setTimeout(() => {
            navigate('/board')
          }, 1500)
        } catch (error) {
          showAlert('게시글 삭제에 실패했습니다: ' + error.message, 'error')
        }
      },
      '게시글 삭제'
    )
  }

  const formatDate = (timestamp) => {
    if (!timestamp) return ''
    const date = timestamp.toDate()
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isAuthor = currentUser && post && currentUser.uid === post.authorId

  if (loading) {
    return (
      <div className="detail-container">
        <div className="loading">로딩 중...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="detail-container">
        <div className="error">{error}</div>
        <Link to="/board" className="back-btn">목록으로 돌아가기</Link>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="detail-container">
        <div className="error">게시글을 찾을 수 없습니다.</div>
        <Link to="/board" className="back-btn">목록으로 돌아가기</Link>
      </div>
    )
  }

  return (
    <div className="detail-container">
      <div className="detail-content">
        <div className="detail-header">
          <div className="post-meta">
            <h1 className="post-title">
              {isEditing ? (
                <input
                  type="text"
                  name="title"
                  value={editData.title}
                  onChange={handleEditChange}
                  className="edit-input"
                />
              ) : (
                post.title
              )}
            </h1>
            <div className="post-info">
              <span className="author">작성자: {post.authorNickname}</span>
              <span className="date">작성일: {formatDate(post.createdAt)}</span>
              {post.updatedAt && post.updatedAt !== post.createdAt && (
                <span className="date">수정일: {formatDate(post.updatedAt)}</span>
              )}
              <span className="views">조회수: {post.views || 0}</span>
            </div>
          </div>
          
          <div className="post-actions">
            <Link to="/board" className="back-btn">목록</Link>
            {isAuthor && (
              <>
                {isEditing ? (
                  <>
                    <button onClick={handleSave} className="save-btn">저장</button>
                    <button onClick={() => {
                      setIsEditing(false)
                      setNewImages([])
                      setRemovedImages([])
                      setEditData({
                        title: post.title,
                        content: post.content
                      })
                    }} className="cancel-btn">취소</button>
                  </>
                ) : (
                  <>
                    <button onClick={handleEdit} className="edit-btn">수정</button>
                    <button onClick={handleDelete} className="delete-btn">삭제</button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <div className="post-content">
          {isEditing ? (
            <textarea
              name="content"
              value={editData.content}
              onChange={handleEditChange}
              className="edit-textarea"
              rows="15"
            />
          ) : (
            <div className="content-text">
              {post.content.split('\n').map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
          )}
        </div>

        {post.images && post.images.length > 0 && (
          <div className="post-images">
            <h3>첨부 이미지</h3>
            <div className="images-grid">
              {post.images
                .filter(img => !removedImages.includes(img))
                .map((imageUrl, index) => (
                <div key={index} className="image-item">
                  <img
                    src={imageUrl}
                    alt={`첨부 이미지 ${index + 1}`}
                    onClick={() => window.open(imageUrl, '_blank')}
                  />
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => removeExistingImage(imageUrl)}
                      className="remove-image-btn"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {isEditing && (
          <div className="edit-images">
            <h3>이미지 편집</h3>
            <div className="image-upload-section">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="image-upload-input"
              />
              <p className="upload-hint">새로운 이미지를 추가하세요 (최대 5개)</p>
            </div>
            
            {newImages.length > 0 && (
              <div className="new-images-preview">
                <h4>새로 추가할 이미지</h4>
                <div className="images-grid">
                  {newImages.map((image, index) => (
                    <div key={index} className="image-item">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`새 이미지 ${index + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeNewImage(index)}
                        className="remove-image-btn"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      <Modal
        isOpen={modal.isOpen}
        onClose={hideModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        showCancel={modal.showCancel}
        onConfirm={modal.onConfirm}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
      />
    </div>
  )
}
