// React와 useEffect 훅을 import합니다
// useEffect는 컴포넌트의 생명주기와 관련된 작업을 처리할 때 사용됩니다
import React, { useEffect } from 'react'
// 모달 컴포넌트의 스타일을 import합니다
import './Modal.css'

/**
 * Modal 컴포넌트 - 재사용 가능한 모달 창 컴포넌트
 * 
 * 이 컴포넌트는 다양한 종류의 알림과 확인 창을 표시하는 데 사용됩니다.
 * alert()나 confirm() 대신 사용하여 더 나은 사용자 경험을 제공합니다.
 * 
 * @param {boolean} isOpen - 모달이 열려있는지 여부를 나타내는 상태
 * @param {function} onClose - 모달을 닫을 때 호출되는 함수
 * @param {string} title - 모달의 제목
 * @param {string} message - 모달에 표시할 메시지 내용
 * @param {string} type - 모달의 타입 ('info', 'success', 'warning', 'error')
 * @param {boolean} showCancel - 취소 버튼을 표시할지 여부
 * @param {function} onConfirm - 확인 버튼을 클릭했을 때 실행될 함수
 * @param {string} confirmText - 확인 버튼의 텍스트
 * @param {string} cancelText - 취소 버튼의 텍스트
 */
export default function Modal({ 
  isOpen,        // 모달이 열려있는지 여부
  onClose,       // 모달을 닫는 함수
  title,         // 모달 제목
  message,       // 모달 메시지
  type = 'info', // 모달 타입 (기본값: 'info')
  showCancel = false, // 취소 버튼 표시 여부 (기본값: false)
  onConfirm,     // 확인 버튼 클릭 시 실행될 함수
  confirmText = '확인', // 확인 버튼 텍스트 (기본값: '확인')
  cancelText = '취소'   // 취소 버튼 텍스트 (기본값: '취소')
}) {
  /**
   * useEffect 훅을 사용하여 모달이 열릴 때와 닫힐 때의 부수 효과를 처리합니다
   * 
   * 의존성 배열 [isOpen, onClose]를 사용하여 이 값들이 변경될 때만 effect가 실행됩니다
   */
  useEffect(() => {
    /**
     * ESC 키를 눌렀을 때 모달을 닫는 함수
     * 키보드 접근성을 위한 기능입니다
     */
    const handleEscape = (e) => {
      // ESC 키가 눌렸는지 확인
      if (e.key === 'Escape') {
        onClose() // 모달을 닫습니다
      }
    }

    // 모달이 열려있을 때만 이벤트 리스너를 추가하고 body 스크롤을 막습니다
    if (isOpen) {
      // 키보드 이벤트 리스너를 document에 추가
      document.addEventListener('keydown', handleEscape)
      // body의 스크롤을 막아서 배경이 스크롤되지 않도록 합니다
      document.body.style.overflow = 'hidden'
    }

    /**
     * cleanup 함수 - 컴포넌트가 언마운트되거나 의존성이 변경될 때 실행됩니다
     * 메모리 누수를 방지하기 위해 이벤트 리스너를 제거하고 스타일을 원래대로 되돌립니다
     */
    return () => {
      // 키보드 이벤트 리스너를 제거
      document.removeEventListener('keydown', handleEscape)
      // body의 스크롤을 다시 활성화
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose]) // isOpen과 onClose가 변경될 때마다 effect가 실행됩니다

  // 모달이 열려있지 않으면 아무것도 렌더링하지 않습니다 (조건부 렌더링)
  if (!isOpen) return null

  /**
   * 모달 배경(backdrop)을 클릭했을 때 모달을 닫는 함수
   * 
   * @param {Event} e - 클릭 이벤트 객체
   */
  const handleBackdropClick = (e) => {
    // 클릭된 요소가 배경 자체인지 확인 (모달 내용이 아닌 경우)
    if (e.target === e.currentTarget) {
      onClose() // 모달을 닫습니다
    }
  }

  /**
   * 확인 버튼을 클릭했을 때 실행되는 함수
   * onConfirm 함수가 있으면 실행하고, 모달을 닫습니다
   */
  const handleConfirm = () => {
    // onConfirm 함수가 전달되었다면 실행
    if (onConfirm) {
      onConfirm()
    }
    // 모달을 닫습니다
    onClose()
  }

  /**
   * 모달 타입에 따라 적절한 아이콘을 반환하는 함수
   * 
   * @returns {string} 이모지 아이콘
   */
  const getIcon = () => {
    switch (type) {
      case 'success':  // 성공 타입
        return '✅'
      case 'warning':  // 경고 타입
        return '⚠️'
      case 'error':    // 오류 타입
        return '❌'
      default:         // 기본 정보 타입
        return 'ℹ️'
    }
  }

  /**
   * 모달 타입에 따라 적절한 CSS 클래스를 반환하는 함수
   * 
   * @returns {string} CSS 클래스명
   */
  const getTypeClass = () => {
    switch (type) {
      case 'success':  // 성공 타입
        return 'modal-success'
      case 'warning':  // 경고 타입
        return 'modal-warning'
      case 'error':    // 오류 타입
        return 'modal-error'
      default:         // 기본 정보 타입
        return 'modal-info'
    }
  }

  /**
   * JSX를 반환하여 모달 UI를 렌더링합니다
   */
  return (
    // 모달 배경 (backdrop) - 반투명한 검은색 배경
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      {/* 모달 컨테이너 - 실제 모달 내용이 들어가는 부분 */}
      <div className={`modal-container ${getTypeClass()}`}>
        {/* 모달 헤더 - 아이콘, 제목, 닫기 버튼이 들어가는 부분 */}
        <div className="modal-header">
          {/* 모달 타입에 따른 아이콘 */}
          <div className="modal-icon">{getIcon()}</div>
          {/* 모달 제목 */}
          <h3 className="modal-title">{title}</h3>
          {/* 모달 닫기 버튼 (X 버튼) */}
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        
        {/* 모달 본문 - 메시지 내용이 들어가는 부분 */}
        <div className="modal-body">
          <p className="modal-message">{message}</p>
        </div>
        
        {/* 모달 푸터 - 버튼들이 들어가는 부분 */}
        <div className="modal-footer">
          {/* showCancel이 true일 때만 취소 버튼을 표시 */}
          {showCancel && (
            <button className="modal-btn modal-btn-cancel" onClick={onClose}>
              {cancelText}
            </button>
          )}
          {/* 확인 버튼 - 타입에 따라 다른 스타일이 적용됩니다 */}
          <button 
            className={`modal-btn modal-btn-confirm ${type}`} 
            onClick={handleConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
