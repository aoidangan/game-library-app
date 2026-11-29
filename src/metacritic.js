// 메타크리틱 점수를 평점대로 나눠요. (메타크리틱 공식 색 구분과 같게: 75+ 긍정, 50~74 중간, 49 이하 부정)
export function metaTier(score) {
  if (score >= 75) return 'high'
  if (score >= 50) return 'mid'
  return 'low'
}
