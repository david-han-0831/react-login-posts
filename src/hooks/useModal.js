// React의 useState 훅을 import합니다
// useState는 컴포넌트에서 상태를 관리하기 위해 사용됩니다
import { useState } from 'react'

/**
 * useModal 커스텀 훅 - 모달 상태와 관련된 로직을 관리하는 훅
 * 
 * 이 훅은 모달의 상태를 관리하고, 다양한 종류의 모달을 쉽게 표시할 수 있는
 * 함수들을 제공합니다. 컴포넌트에서 모달 관련 로직을 재사용할 수 있게 해줍니다.
 * 
 * @returns {Object} 모달 상태와 관련 함수들을 포함한 객체
 */
export const useModal = () => {
  /**
   * 모달의 상태를 관리하는 useState 훅
   * 
   * modal 객체는 다음과 같은 속성들을 가집니다:
   * - isOpen: 모달이 열려있는지 여부 (boolean)
   * - title: 모달의 제목 (string)
   * - message: 모달에 표시할 메시지 (string)
   * - type: 모달의 타입 ('info', 'success', 'warning', 'error')
   * - showCancel: 취소 버튼을 표시할지 여부 (boolean)
   * - onConfirm: 확인 버튼 클릭 시 실행될 함수 (function)
   * - confirmText: 확인 버튼의 텍스트 (string)
   * - cancelText: 취소 버튼의 텍스트 (string)
   */
  const [modal, setModal] = useState({
    isOpen: false,        // 모달이 열려있는지 여부 (초기값: false)
    title: '',           // 모달 제목 (초기값: 빈 문자열)
    message: '',         // 모달 메시지 (초기값: 빈 문자열)
    type: 'info',        // 모달 타입 (초기값: 'info')
    showCancel: false,   // 취소 버튼 표시 여부 (초기값: false)
    onConfirm: null,     // 확인 버튼 클릭 시 실행될 함수 (초기값: null)
    confirmText: '확인', // 확인 버튼 텍스트 (초기값: '확인')
    cancelText: '취소'   // 취소 버튼 텍스트 (초기값: '취소')
  })

  /**
   * 커스텀 모달을 표시하는 함수
   * 
   * 이 함수는 모든 모달 속성을 직접 설정할 수 있게 해줍니다.
   * 복잡한 모달이 필요할 때 사용합니다.
   * 
   * @param {Object} options - 모달 설정 옵션
   * @param {string} options.title - 모달 제목
   * @param {string} options.message - 모달 메시지
   * @param {string} options.type - 모달 타입 (기본값: 'info')
   * @param {boolean} options.showCancel - 취소 버튼 표시 여부 (기본값: false)
   * @param {function} options.onConfirm - 확인 버튼 클릭 시 실행될 함수 (기본값: null)
   * @param {string} options.confirmText - 확인 버튼 텍스트 (기본값: '확인')
   * @param {string} options.cancelText - 취소 버튼 텍스트 (기본값: '취소')
   */
  const showModal = ({
    title,                    // 모달 제목
    message,                  // 모달 메시지
    type = 'info',           // 모달 타입 (기본값: 'info')
    showCancel = false,      // 취소 버튼 표시 여부 (기본값: false)
    onConfirm = null,        // 확인 버튼 클릭 시 실행될 함수 (기본값: null)
    confirmText = '확인',    // 확인 버튼 텍스트 (기본값: '확인')
    cancelText = '취소'      // 취소 버튼 텍스트 (기본값: '취소')
  }) => {
    // setModal을 사용하여 모달 상태를 업데이트합니다
    setModal({
      isOpen: true,          // 모달을 열기 위해 isOpen을 true로 설정
      title,                 // 전달받은 제목 설정
      message,               // 전달받은 메시지 설정
      type,                  // 전달받은 타입 설정
      showCancel,            // 전달받은 취소 버튼 표시 여부 설정
      onConfirm,             // 전달받은 확인 함수 설정
      confirmText,           // 전달받은 확인 버튼 텍스트 설정
      cancelText             // 전달받은 취소 버튼 텍스트 설정
    })
  }

  /**
   * 모달을 숨기는 함수
   * 
   * 이 함수는 모달의 isOpen 상태만 false로 변경하여 모달을 닫습니다.
   * 다른 모달 속성들은 그대로 유지됩니다.
   */
  const hideModal = () => {
    // setModal에 함수를 전달하여 이전 상태를 기반으로 새로운 상태를 만듭니다
    setModal(prev => ({ 
      ...prev,        // 이전 상태의 모든 속성을 복사 (스프레드 연산자 사용)
      isOpen: false   // isOpen만 false로 변경
    }))
  }

  /**
   * 간단한 알림 모달을 표시하는 함수
   * 
   * 이 함수는 alert() 대신 사용할 수 있는 간단한 알림 모달을 표시합니다.
   * 타입에 따라 자동으로 적절한 제목이 설정됩니다.
   * 
   * @param {string} message - 표시할 메시지
   * @param {string} type - 모달 타입 (기본값: 'info')
   */
  const showAlert = (message, type = 'info') => {
    // showModal 함수를 호출하여 알림 모달을 표시합니다
    showModal({
      // 타입에 따라 적절한 제목을 자동으로 설정합니다
      title: type === 'error' ? '오류' :           // 오류 타입일 때
             type === 'success' ? '성공' :         // 성공 타입일 때
             type === 'warning' ? '경고' :         // 경고 타입일 때
             '알림',                               // 기본값 (info 타입)
      message,  // 전달받은 메시지
      type      // 전달받은 타입
    })
  }

  /**
   * 확인/취소 모달을 표시하는 함수
   * 
   * 이 함수는 confirm() 대신 사용할 수 있는 확인 모달을 표시합니다.
   * 사용자가 확인을 클릭하면 전달받은 onConfirm 함수가 실행됩니다.
   * 
   * @param {string} message - 표시할 메시지
   * @param {function} onConfirm - 확인 버튼 클릭 시 실행될 함수
   * @param {string} title - 모달 제목 (기본값: '확인')
   */
  const showConfirm = (message, onConfirm, title = '확인') => {
    // showModal 함수를 호출하여 확인 모달을 표시합니다
    showModal({
      title,              // 전달받은 제목 (기본값: '확인')
      message,            // 전달받은 메시지
      type: 'warning',    // 확인 모달은 항상 경고 타입으로 설정
      showCancel: true,   // 취소 버튼을 표시합니다
      onConfirm,          // 전달받은 확인 함수
      confirmText: '확인', // 확인 버튼 텍스트
      cancelText: '취소'   // 취소 버튼 텍스트
    })
  }

  /**
   * 훅에서 사용할 수 있는 값들과 함수들을 반환합니다
   * 
   * 이 객체를 통해 컴포넌트에서 모달 관련 기능을 사용할 수 있습니다.
   */
  return {
    modal,        // 현재 모달 상태 객체
    showModal,    // 커스텀 모달을 표시하는 함수
    hideModal,    // 모달을 숨기는 함수
    showAlert,    // 간단한 알림 모달을 표시하는 함수
    showConfirm   // 확인/취소 모달을 표시하는 함수
  }
}
