// ─────────────────────────────────────────────────────────────
//  THRE3RIC COIN 입금 계좌  ★ 여기만 직접 채워 주세요 ★
//
//  - 비워 두면 WALLET의 충전 화면에 '입금 계좌 준비 중'이 뜨고 충전 요청 버튼이 잠겨요.
//  - 채우고 e3-v2(또는 main)에 올리면 다음 빌드부터 바로 보여요.
//  - 이 값은 앱 화면에 그대로 보이는 공개 정보예요 (입금받을 계좌만 적어 주세요).
//
//  예)  bank: '카카오뱅크', account: '3333-00-0000000', holder: '홍길동', note: '입금자명은 주문번호로 적어 주세요'
// ─────────────────────────────────────────────────────────────
export const BANK = {
  /** 은행 이름 */
  bank: '',
  /** 계좌 번호 (- 넣어도 돼요) */
  account: '',
  /** 예금주 */
  holder: '',
  /** 입금할 때 덧붙일 한 줄 안내 (없으면 비워 두세요) */
  note: '',
}

export const bankReady = () => !!(BANK.bank.trim() && BANK.account.trim())
export const bankLine = () => [BANK.bank, BANK.account, BANK.holder && '(' + BANK.holder + ')'].filter(Boolean).join(' ')
