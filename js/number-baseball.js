// DOM 요소 선택 - html에서 필요한 요소를 가져옴
const input = document.querySelector('#input'); // 입력
const form = document.querySelector('#form'); // 폼 제출 이벤트
const logs = document.querySelector('#logs'); // 시도 로그
const triesCounter = document.querySelector('.tries-counter'); // 남은 횟수
const button = document.querySelector('#form button'); // ✅ 버튼 요소 선택
const memoPad = document.querySelector('#memo-pad'); // 메모 기능
const memoRow1 = document.querySelector('#memo-row1'); // 1~4까지 버튼
const memoRow2 = document.querySelector('#memo-row2'); // 5~9까지 버튼

// 길이가 4를 넘지 않으며 중복되지 않게 정답 생성
const answer = new Set();
while (answer.size < 4) { 
    const randomNum = Math.floor(Math.random() * 9) + 1;
    answer.add(randomNum);
}

// 랜덤으로 만들어진 정답을 배열로 저장
const answerArray = Array.from(answer);

// 입력 기록과 남은 시도 횟수
const tries = [];
let remainingTries = 10;

// 메모패드 생성
for (let i = 1; i <= 9; i++) {
    const numElement = document.createElement('div');
    numElement.className = 'memo-number';
    numElement.textContent = i;

    // 4 이하는 첫 번째 줄에, 나머지는 두 번째 줄에 추가
    if (i <= 4) {
        memoRow1.appendChild(numElement);
    } else {
        memoRow2.appendChild(numElement);
    }
}

// 메모패드의 클릭 이벤트 처리 (상태 순환)
memoPad.addEventListener('click', (event) => {
    if (event.target.classList.contains('memo-number')) {
        const target = event.target;
        // data-state 속성을 이용해 상태를 관리 (default -> likely -> unlikely -> default)
        const currentState = target.dataset.state || 'default';

        if (currentState === 'default') {
            target.dataset.state = 'likely'; // 유력한 후보 (초록색)
        } else if (currentState === 'likely') {
            target.dataset.state = 'unlikely'; // 제외할 숫자 (빨간색/취소선)
        } else {
            target.dataset.state = 'default'; // 기본 상태
        }
    }
});

// 입력값 검증 함수 
// 1. 4자리이며, 2. 문자가 아닌 숫자이고, 3. 입력된 수에 중복된 값이 없으며, 4. 시도하지 않은 값
function checkInput(input) {
    if (input.length !== 4) {
        return alert('4자리 숫자를 입력하세요.');
    }
    if (/\D/.test(input)) {
        return alert('숫자만 입력해 주세요.');
    }
    if (new Set(input).size !== 4) {
        return alert('중복된 숫자를 입력했습니다.');
    }
    if (tries.includes(input)) {
        return alert('이미 시도한 값입니다.');
    }
    return true;
}

// 폼 제출 이벤트 처리
form.addEventListener('submit', (event) => {
    event.preventDefault();

    const value = input.value;
    input.value = '';

    const valid = checkInput(value);
    if (!valid) {
        return;
    }

    // 시도 횟수 차감 및 화면 업데이트
    remainingTries -= 1;
    triesCounter.textContent = `남은 횟수: ${remainingTries}`;
    tries.push(value);

    // 스트라이크와 볼 계산
    let strike = 0;
    let ball = 0;

    // 안전한 계산을 위해 입력받은 값을 배열로 변경
    const valueArray = value.split('').map(Number);

    for (let i = 0; i < valueArray.length; i++) {
        const digit = valueArray[i];
        const answerIndex = answerArray.indexOf(digit);

        if (answerIndex > -1) {
            if (answerIndex === i) {
                strike += 1;
            } else {
                ball += 1;
            }
        }
    }

    // 결과 표시
    logs.append(`${value} : ${strike}S ${ball}B`, document.createElement('br'));

    // 결과 처리를 아래로 내려 시도 로그가 보이게 하기
    // 정답 확인
    if (answerArray.join('') === value) {
        logs.append(`홈런! 🎉`, document.createElement('br'));
        input.disabled = true;
        button.disabled = true; // ✅ 버튼 및 입력 비활성화
        return;
    }

    // 게임 오버 조건 확인
    if (remainingTries <= 0) {
        logs.append(`패배! 정답은 ${answerArray.join('')} 입니다.`, document.createElement('br'));
        input.disabled = true;
        button.disabled = true; // ✅ 버튼 및 입력 비활성화
        return;
    }
});