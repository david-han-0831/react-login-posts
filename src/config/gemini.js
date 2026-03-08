import { GoogleGenerativeAI } from '@google/generative-ai'

// Gemini API 키 (환경변수에서 가져오거나 직접 설정)
const API_KEY = process.env.REACT_APP_GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY_HERE'

// API 키 디버깅 (개발 중에만 사용)
if (process.env.NODE_ENV === 'development') {
  console.log('Gemini API Key:', API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT SET')
}

// API 키 유효성 검사
if (!API_KEY || API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
  console.error('❌ Gemini API 키가 설정되지 않았습니다!')
  console.error('📝 .env 파일에 REACT_APP_GEMINI_API_KEY를 설정해주세요.')
}

// Gemini AI 인스턴스 생성
const genAI = new GoogleGenerativeAI(API_KEY)

// 사용 가능한 모델 목록 (우선순위 순)
const AVAILABLE_MODELS = [
  "gemini-2.0-flash",
  "gemini-1.5-pro",
  "gemini-1.5-flash",
  "gemini-1.5-pro-latest",
  "gemini-pro"
]

// 모델 생성 함수 (fallback 로직 포함)
const createModel = (modelName) => {
  try {
    return genAI.getGenerativeModel({ model: modelName })
  } catch (error) {
    console.warn(`⚠️ 모델 ${modelName} 생성 실패:`, error.message)
    return null
  }
}

// 사용 가능한 모델 찾기
let selectedModel = null
let selectedModelName = null

for (const modelName of AVAILABLE_MODELS) {
  selectedModel = createModel(modelName)
  if (selectedModel) {
    selectedModelName = modelName
    break
  }
}

if (!selectedModel) {
  console.error('❌ 사용 가능한 Gemini 모델을 찾을 수 없습니다!')
  console.error('📝 API 키와 모델명을 확인해주세요.')
}

export const model = selectedModel

// 모델 정보 로깅
if (process.env.NODE_ENV === 'development') {
  if (selectedModelName) {
    console.log('🤖 사용 중인 Gemini 모델:', selectedModelName)
  } else {
    console.error('❌ Gemini 모델 초기화 실패')
  }
}

/**
 * AI 글쓰기 도움 함수들
 */
export const aiHelpers = {
  /**
   * 제목 개선 제안
   * @param {string} title - 현재 제목
   * @returns {Promise<string>} 개선된 제목 제안
   */
  async improveTitle(title) {
    if (!model) {
      throw new Error('Gemini 모델이 초기화되지 않았습니다. API 키를 확인해주세요.')
    }
    
    try {
      const prompt = `
        다음 게시글 제목을 더 매력적이고 명확하게 개선해주세요.
        원래 의미는 유지하면서 더 흥미롭고 클릭하고 싶게 만들어주세요.
        
        원래 제목: "${title}"
        
        개선된 제목 3개를 제안해주세요. 각 제목은 한 줄씩 작성해주세요.
      `
      
      const result = await model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('제목 개선 API 에러:', error)
      throw new Error('제목 개선 중 오류가 발생했습니다: ' + error.message)
    }
  },

  /**
   * 내용 확장 및 개선
   * @param {string} content - 현재 내용
   * @returns {Promise<string>} 개선된 내용
   */
  async expandContent(content) {
    if (!model) {
      throw new Error('Gemini 모델이 초기화되지 않았습니다. API 키를 확인해주세요.')
    }
    
    try {
      const prompt = `
        다음 게시글 내용을 더 풍부하고 읽기 좋게 개선해주세요.
        원래 내용의 핵심은 유지하면서 더 자세하고 흥미로운 내용으로 확장해주세요.
        
        원래 내용: "${content}"
        
        개선된 내용을 작성해주세요.
      `
      
      const result = await model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      throw new Error('내용 개선 중 오류가 발생했습니다: ' + error.message)
    }
  },

  /**
   * 글쓰기 아이디어 제안
   * @param {string} topic - 주제 (선택사항)
   * @returns {Promise<string>} 글쓰기 아이디어
   */
  async suggestIdeas(topic = '') {
    if (!model) {
      throw new Error('Gemini 모델이 초기화되지 않았습니다. API 키를 확인해주세요.')
    }
    
    try {
      const prompt = topic 
        ? `
          "${topic}" 주제로 흥미로운 게시글 아이디어 5개를 제안해주세요.
          각 아이디어는 제목과 간단한 설명을 포함해주세요.
        `
        : `
          흥미로운 게시글 아이디어 5개를 제안해주세요.
          각 아이디어는 제목과 간단한 설명을 포함해주세요.
        `
      
      const result = await model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      throw new Error('아이디어 제안 중 오류가 발생했습니다: ' + error.message)
    }
  },

  /**
   * 문법 및 스타일 검사
   * @param {string} text - 검사할 텍스트
   * @returns {Promise<string>} 검사 결과 및 개선 제안
   */
  async checkGrammar(text) {
    if (!model) {
      throw new Error('Gemini 모델이 초기화되지 않았습니다. API 키를 확인해주세요.')
    }
    
    try {
      const prompt = `
        다음 텍스트의 문법, 맞춤법, 표현을 검사하고 개선 제안을 해주세요.
        
        텍스트: "${text}"
        
        문제점과 개선 제안을 구체적으로 알려주세요.
      `
      
      const result = await model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      throw new Error('문법 검사 중 오류가 발생했습니다: ' + error.message)
    }
  }
}
