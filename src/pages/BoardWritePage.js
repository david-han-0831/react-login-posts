// React의 useState 훅을 import합니다
import React, { useState } from 'react'
// 인증 관련 상태와 함수를 사용하기 위해 useAuth 훅을 import합니다
import { useAuth } from '../contexts/AuthContext'
// Firebase의 Firestore와 Storage 인스턴스를 import합니다
import { db, storage } from '../firebase'
// Firestore의 필요한 함수들을 import합니다
import { collection, addDoc, Timestamp } from 'firebase/firestore'
// Firebase Storage의 필요한 함수들을 import합니다
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
// React Router의 useNavigate 훅을 import합니다 (페이지 이동을 위해)
import { useNavigate } from 'react-router-dom'
// 모달 관련 기능을 사용하기 위해 useModal 훅을 import합니다
import { useModal } from '../hooks/useModal'
// 모달 컴포넌트를 import합니다
import Modal from '../components/Modal'
// Gemini AI 도움 함수들을 import합니다
import { aiHelpers } from '../config/gemini'
// 게시글 작성 페이지의 스타일을 import합니다
import './BoardWritePage.css'

/**
 * BoardWritePage 컴포넌트 - 게시글 작성 페이지
 * 
 * 이 컴포넌트는 사용자가 새로운 게시글을 작성할 수 있는 페이지입니다.
 * 제목, 내용, 이미지(최대 5개)를 입력할 수 있으며, Firebase Firestore에 저장됩니다.
 * 이미지는 Firebase Storage에 업로드됩니다.
 */
export default function BoardWritePage() {
  // useAuth 훅을 사용하여 현재 로그인한 사용자 정보를 가져옵니다
  const { currentUser, userInfo } = useAuth()
  // useNavigate 훅을 사용하여 페이지 이동 기능을 가져옵니다
  const navigate = useNavigate()
  
  /**
   * 폼 데이터를 관리하는 상태
   * 게시글의 제목과 내용을 저장합니다
   */
  const [formData, setFormData] = useState({
    title: '',    // 게시글 제목 (초기값: 빈 문자열)
    content: ''   // 게시글 내용 (초기값: 빈 문자열)
  })
  
  /**
   * 선택된 이미지 파일들을 저장하는 상태
   * File 객체들의 배열을 저장합니다
   */
  const [images, setImages] = useState([])
  
  /**
   * 업로드된 이미지의 URL들을 저장하는 상태
   * Firebase Storage에서 반환된 다운로드 URL들을 저장합니다
   */
  const [imageUrls, setImageUrls] = useState([])
  
  /**
   * 로딩 상태를 관리하는 상태
   * 게시글 작성 중일 때 true가 되어 버튼을 비활성화합니다
   */
  const [loading, setLoading] = useState(false)
  
  /**
   * 에러 메시지를 저장하는 상태
   * 폼 검증이나 서버 에러 시 사용자에게 표시할 메시지를 저장합니다
   */
  const [error, setError] = useState('')
  
  /**
   * AI 도움 기능 관련 상태들
   */
  const [aiLoading, setAiLoading] = useState(false)  // AI 작업 로딩 상태
  const [aiSuggestion, setAiSuggestion] = useState('')  // AI 제안 내용
  const [showAiPanel, setShowAiPanel] = useState(false)  // AI 패널 표시 여부
  const [aiAction, setAiAction] = useState('')  // 현재 AI 작업 타입
  
  // useModal 훅을 사용하여 모달 관련 기능을 가져옵니다
  const { modal, showAlert, hideModal } = useModal()

  /**
   * 폼 입력 필드의 값이 변경될 때 호출되는 함수
   * 
   * @param {Event} e - 입력 이벤트 객체
   */
  const handleChange = (e) => {
    // setFormData를 사용하여 폼 데이터를 업데이트합니다
    setFormData({
      ...formData,                    // 기존 폼 데이터를 복사 (스프레드 연산자 사용)
      [e.target.name]: e.target.value // 변경된 필드의 값을 업데이트
    })
  }

  /**
   * 이미지 파일이 선택될 때 호출되는 함수
   * 
   * @param {Event} e - 파일 입력 이벤트 객체
   */
  const handleImageChange = (e) => {
    // 선택된 파일들을 배열로 변환합니다
    const files = Array.from(e.target.files)
    console.log(files)
    // 이미지 개수가 5개를 초과하는지 확인
    if (files.length > 5) {
      setError('이미지는 최대 5개까지 업로드할 수 있습니다.')
      return // 함수를 종료합니다
    }
    
    // 선택된 이미지 파일들을 상태에 저장합니다
    setImages(files)
    // 에러 메시지를 초기화합니다
    setError('')
  }

  /**
   * 선택된 이미지들을 Firebase Storage에 업로드하는 함수
   * 
   * @returns {Promise<string[]>} 업로드된 이미지들의 다운로드 URL 배열
   */
  const uploadImages = async () => {
    // 각 이미지에 대해 업로드 Promise를 생성합니다
    const uploadPromises = images.map(async (image) => {
      // Firebase Storage에 저장할 파일 경로를 생성합니다
      // 'posts/' 폴더에 타임스탬프와 원본 파일명을 조합한 이름으로 저장
      const imageRef = ref(storage, `posts/${Date.now()}_${image.name}`)
      
      // 이미지 파일을 Firebase Storage에 업로드합니다
      const snapshot = await uploadBytes(imageRef, image)
      
      // 업로드된 파일의 다운로드 URL을 가져옵니다
      return await getDownloadURL(snapshot.ref)
    })
    
    // 모든 이미지 업로드가 완료될 때까지 기다린 후 URL 배열을 반환합니다
    return await Promise.all(uploadPromises)
  }

  /**
   * 폼 제출 시 호출되는 함수 (게시글 작성)
   * 
   * @param {Event} e - 폼 제출 이벤트 객체
   */
  const handleSubmit = async (e) => {
    // 폼의 기본 제출 동작(페이지 새로고침)을 방지합니다
    e.preventDefault()
    
    // 제목과 내용이 입력되었는지 확인합니다
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('제목과 내용을 입력해주세요.')
      return // 함수를 종료합니다
    }

    try {
      // 로딩 상태를 true로 설정하여 중복 제출을 방지합니다
      setLoading(true)
      // 에러 메시지를 초기화합니다
      setError('')

      // 이미지가 선택된 경우 업로드합니다
      let uploadedImageUrls = []
      if (images.length > 0) {
        uploadedImageUrls = await uploadImages()
      }

      // Firestore에 저장할 게시글 데이터를 구성합니다
      const postData = {
        title: formData.title.trim(),                    // 제목 (앞뒤 공백 제거)
        content: formData.content.trim(),                // 내용 (앞뒤 공백 제거)
        authorId: currentUser.uid,                       // 작성자 ID (Firebase UID)
        authorEmail: currentUser.email,                  // 작성자 이메일
        authorNickname: userInfo?.nickname || '익명',    // 작성자 닉네임 (없으면 '익명')
        images: uploadedImageUrls,                       // 업로드된 이미지 URL 배열
        views: 0,                                        // 조회수 (초기값: 0)
        createdAt: Timestamp.now(),                      // 생성 시간
        updatedAt: Timestamp.now()                       // 수정 시간 (초기에는 생성 시간과 동일)
      }

      // Firestore의 'posts' 컬렉션에 새 문서를 추가합니다
      await addDoc(collection(db, 'posts'), postData)
      
      // 성공 모달을 표시합니다
      alert('게시글 작성 완료')
      // showAlert('게시글이 성공적으로 작성되었습니다!', 'success')
      
      // 1.5초 후 게시판 목록 페이지로 이동합니다
      setTimeout(() => {
        navigate('/board')
      }, 1500)
    } catch (error) {
      // 에러 발생 시 에러 메시지를 설정합니다
      setError('게시글 작성에 실패했습니다: ' + error.message)
    }
    
    // 로딩 상태를 false로 설정합니다
    setLoading(false)
  }

  /**
   * 선택된 이미지 중 특정 이미지를 제거하는 함수
   * 
   * @param {number} index - 제거할 이미지의 인덱스
   */
  const removeImage = (index) => {
    // filter 메서드를 사용하여 해당 인덱스의 이미지를 제외한 새 배열을 생성합니다
    const newImages = images.filter((_, i) => i !== index)
    // 새로운 이미지 배열로 상태를 업데이트합니다
    setImages(newImages)
  }

  /**
   * AI 제목 개선 함수
   */
  const handleAiImproveTitle = async () => {
    if (!formData.title.trim()) {
      // alert('제목을 입력하세요')
      showAlert('제목을 먼저 입력해주세요.', 'warning')
      return
    }

    try {
      setAiLoading(true)
      setAiAction('제목 개선')
      setShowAiPanel(true)
      setAiSuggestion('AI가 제목을 개선하고 있습니다...')
      
      const suggestion = await aiHelpers.improveTitle(formData.title)
      setAiSuggestion(suggestion)
    } catch (error) {
      setAiSuggestion('')
      showAlert(error.message, 'error')
      setShowAiPanel(false)
    } finally {
      setAiLoading(false)
    }
  }

  /**
   * AI 내용 개선 함수
   */
  const handleAiExpandContent = async () => {
    if (!formData.content.trim()) {
      showAlert('내용을 먼저 입력해주세요.', 'warning')
      return
    }

    try {
      setAiLoading(true)
      setAiAction('내용 개선')
      setShowAiPanel(true)
      setAiSuggestion('AI가 내용을 개선하고 있습니다...')
      
      const suggestion = await aiHelpers.expandContent(formData.content)
      setAiSuggestion(suggestion)
    } catch (error) {
      setAiSuggestion('')
      showAlert(error.message, 'error')
      setShowAiPanel(false)
    } finally {
      setAiLoading(false)
    }
  }

  /**
   * AI 아이디어 제안 함수
   */
  const handleAiSuggestIdeas = async () => {
    try {
      setAiLoading(true)
      setAiAction('아이디어 제안')
      setShowAiPanel(true)
      setAiSuggestion('AI가 글쓰기 아이디어를 생성하고 있습니다...')
      
      const suggestion = await aiHelpers.suggestIdeas(formData.title)
      setAiSuggestion(suggestion)
    } catch (error) {
      setAiSuggestion('')
      showAlert(error.message, 'error')
      setShowAiPanel(false)
    } finally {
      setAiLoading(false)
    }
  }

  /**
   * AI 문법 검사 함수
   */
  const handleAiCheckGrammar = async () => {
    if (!formData.content.trim()) {
      showAlert('내용을 먼저 입력해주세요.', 'warning')
      return
    }

    try {
      setAiLoading(true)
      setAiAction('문법 검사')
      setShowAiPanel(true)
      setAiSuggestion('AI가 문법을 검사하고 있습니다...')
      
      const suggestion = await aiHelpers.checkGrammar(formData.content)
      setAiSuggestion(suggestion)
    } catch (error) {
      setAiSuggestion('')
      showAlert(error.message, 'error')
      setShowAiPanel(false)
    } finally {
      setAiLoading(false)
    }
  }

  /**
   * AI 제안 내용을 적용하는 함수
   * @param {string} type - 적용할 타입 ('title' 또는 'content')
   */
  const applyAiSuggestion = (type) => {
    if (type === 'title' && formData.title) {
      setFormData({
        ...formData,
        title: aiSuggestion.split('\n')[0] // 첫 번째 제안을 제목으로 사용
      })
    } else if (type === 'content' && formData.content) {
      setFormData({
        ...formData,
        content: aiSuggestion
      })
    }
    setShowAiPanel(false)
    setAiSuggestion('')
    showAlert('AI 제안이 적용되었습니다!', 'success')
  }

  /**
   * AI 패널을 닫는 함수
   */
  const closeAiPanel = () => {
    setShowAiPanel(false)
    setAiSuggestion('')
    setAiAction('')
  }

  /**
   * JSX를 반환하여 게시글 작성 페이지 UI를 렌더링합니다
   */
  return (
    // 게시글 작성 페이지의 전체 컨테이너
    <div className="write-container">
      {/* 게시글 작성 폼 컨테이너 */}
      <div className="write-form">
        {/* 페이지 제목 */}
        <h2>게시글 작성</h2>
        
        {/* 에러 메시지가 있을 때만 표시 (조건부 렌더링) */}
        {error && <div className="error-message">{error}</div>}
        
        {/* 게시글 작성 폼 */}
        <form onSubmit={handleSubmit}>
          {/* 제목 입력 필드 그룹 */}
          <div className="form-group">
            <label htmlFor="title">제목</label>
            <div className="input-with-ai">
              <input
                type="text"                    // 텍스트 입력 필드
                id="title"                     // label과 연결하기 위한 ID
                name="title"                   // 폼 데이터에서 사용할 이름
                placeholder="제목을 입력하세요" // 플레이스홀더 텍스트
                value={formData.title}         // 현재 입력된 값 (제어 컴포넌트)
                onChange={handleChange}        // 값 변경 시 호출될 함수
                required                       // 필수 입력 필드로 설정
              />
              <button
                type="button"
                onClick={handleAiImproveTitle}
                disabled={aiLoading}
                className="ai-btn ai-title-btn"
                title="AI가 제목을 개선해드립니다"
              >
                ✨ 제목 개선
              </button>
            </div>
          </div>

          {/* 내용 입력 필드 그룹 */}
          <div className="form-group">
            <label htmlFor="content">내용</label>
            <div className="textarea-with-ai">
              <textarea
                id="content"                   // label과 연결하기 위한 ID
                name="content"                 // 폼 데이터에서 사용할 이름
                placeholder="내용을 입력하세요" // 플레이스홀더 텍스트
                value={formData.content}       // 현재 입력된 값 (제어 컴포넌트)
                onChange={handleChange}        // 값 변경 시 호출될 함수
                rows="10"                      // 텍스트 영역의 행 수
                required                       // 필수 입력 필드로 설정
              />
              <div className="ai-content-buttons">
                <button
                  type="button"
                  onClick={handleAiExpandContent}
                  disabled={aiLoading}
                  className="ai-btn ai-content-btn"
                  title="AI가 내용을 개선해드립니다"
                >
                  📝 내용 개선
                </button>
                <button
                  type="button"
                  onClick={handleAiCheckGrammar}
                  disabled={aiLoading}
                  className="ai-btn ai-grammar-btn"
                  title="AI가 문법을 검사해드립니다"
                >
                  🔍 문법 검사
                </button>
              </div>
            </div>
          </div>

          {/* 이미지 업로드 필드 그룹 */}
          <div className="form-group">
            <label htmlFor="images">이미지 (최대 5개)</label>
            <input
              type="file"                    // 파일 입력 필드
              id="images"                    // label과 연결하기 위한 ID
              accept="image/*"               // 이미지 파일만 선택 가능
              multiple                       // 여러 파일 선택 가능
              onChange={handleImageChange}   // 파일 선택 시 호출될 함수
            />
            {/* 선택된 이미지가 있을 때만 미리보기 표시 (조건부 렌더링) */}
            {images.length > 0 && (
              <div className="image-preview">
                {/* 선택된 각 이미지에 대해 미리보기 생성 */}
                {images.map((image, index) => (
                  <div key={index} className="image-item">
                    {/* 이미지 미리보기 (URL.createObjectURL로 로컬 파일 URL 생성) */}
                    <img
                      src={URL.createObjectURL(image)}  // 로컬 파일의 임시 URL
                      alt={`미리보기 ${index + 1}`}      // 접근성을 위한 alt 텍스트
                    />
                    {/* 이미지 제거 버튼 */}
                    <button
                      type="button"                     // 폼 제출을 방지하기 위해 button 타입
                      onClick={() => removeImage(index)} // 클릭 시 해당 이미지 제거
                      className="remove-image"          // 스타일링을 위한 클래스
                    >
                      ×  {/* X 표시 */}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* AI 도움 버튼들 */}
          <div className="ai-help-section">
            <h3>🤖 AI 글쓰기 도우미</h3>
            <div className="ai-help-buttons">
              <button
                type="button"
                onClick={handleAiSuggestIdeas}
                disabled={aiLoading}
                className="ai-help-btn"
                title="AI가 글쓰기 아이디어를 제안해드립니다"
              >
                💡 아이디어 제안
              </button>
            </div>
          </div>

          {/* 폼 액션 버튼들 */}
          <div className="form-actions">
            {/* 취소 버튼 - 게시판 목록으로 돌아가기 */}
            <button
              type="button"                           // 폼 제출을 방지하기 위해 button 타입
              onClick={() => navigate('/board')}      // 클릭 시 게시판 목록으로 이동
              className="cancel-btn"                  // 스타일링을 위한 클래스
            >
              취소
            </button>
            {/* 제출 버튼 - 게시글 작성 */}
            <button 
              type="submit"                           // 폼 제출 버튼
              disabled={loading || aiLoading}         // 로딩 중일 때 비활성화
              className="submit-btn"                  // 스타일링을 위한 클래스
            >
              {/* 로딩 상태에 따라 버튼 텍스트 변경 */}
              {loading ? '작성 중...' : '작성하기'}
            </button>
          </div>
        </form>
      </div>
      
      {/* AI 제안 패널 */}
      {showAiPanel && (
        <div className="ai-panel">
          <div className="ai-panel-header">
            <h3>🤖 AI {aiAction} 결과</h3>
            <button onClick={closeAiPanel} className="close-ai-panel">×</button>
          </div>
          <div className="ai-panel-content">
            {aiLoading ? (
              <div className="ai-loading">
                <div className="loading-spinner"></div>
                <p>AI가 작업 중입니다...</p>
              </div>
            ) : (
              <div className="ai-suggestion">
                <pre>{aiSuggestion}</pre>
                <div className="ai-panel-actions">
                  {aiAction === '제목 개선' && (
                    <button
                      onClick={() => applyAiSuggestion('title')}
                      className="apply-suggestion-btn"
                    >
                      제목에 적용
                    </button>
                  )}
                  {aiAction === '내용 개선' && (
                    <button
                      onClick={() => applyAiSuggestion('content')}
                      className="apply-suggestion-btn"
                    >
                      내용에 적용
                    </button>
                  )}
                  <button
                    onClick={closeAiPanel}
                    className="close-suggestion-btn"
                  >
                    닫기
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* 모달 컴포넌트 - 성공/에러 메시지 표시용 */}
      <Modal
        isOpen={modal.isOpen}           // 모달이 열려있는지 여부
        onClose={hideModal}             // 모달을 닫는 함수
        title={modal.title}             // 모달 제목
        message={modal.message}         // 모달 메시지
        type={modal.type}               // 모달 타입 (success, error 등)
        showCancel={modal.showCancel}   // 취소 버튼 표시 여부
        onConfirm={modal.onConfirm}     // 확인 버튼 클릭 시 실행될 함수
        confirmText={modal.confirmText} // 확인 버튼 텍스트
        cancelText={modal.cancelText}   // 취소 버튼 텍스트
      />
    </div>
  )
}
