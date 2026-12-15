// ============================================
// Tic-Tac-Toe 상태 공간 트리 시각화
// Force-directed Graph Drawing 알고리즘
// ============================================

// ===== 1. 게임 변수 선언 =====
// 현재 게임 보드 상태
let currentBoard = [
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

let currentPlayer = "X"; // 현재 플레이어 (사용자는 X)

// 게임 종료 상태
let gameOver = false;
let gameResult = null; // 'X', 'O', 'draw', null

// 상태 공간 트리 (현재 상태에서의 다음 가능한 상태들만)
let states = []; // 상태 배열
let edges = []; // 엣지 배열

// Force-directed 알고리즘 변수
let repulsionForce = 8000; // 반발력 상수 (증가: 노드 간 충돌 방지)
let springConstant = 0.01; // 스프링 상수
let idealLength = 150; // 이상적인 엣지 길이
let damping = 0.9; // 마찰 계수

// 시각화 변수
let offsetX = 0;
let offsetY = 0;
let zoom = 1;
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
let selectedState = null;

// 모드: 'board' (보드 모드) 또는 'tree' (트리 모드)
let mode = "board";

// 보드 그리드 설정
let boardSize = 300;
let cellSize = boardSize / 3;
let boardStartX = 0;
let boardStartY = 0;

// ===== 2. p5.js 초기 설정 =====
function setup() {
  // 캔버스 생성
  let canvas = createCanvas(1200, 800);
  canvas.parent("canvasContainer");
  background(245, 245, 250);

  // 보드 시작 위치 (화면 중앙)
  boardStartX = width / 2 - boardSize / 2;
  boardStartY = height / 2 - boardSize / 2;
}

// ===== 3. 게임 메인 루프 =====
function draw() {
  background(245, 245, 250);

  if (gameOver) {
    // 게임 종료 오버레이 표시
    drawGameOverOverlay();
    return;
  }

  if (mode === "board") {
    // 보드 모드: 빈 보드 그리기 (루트 노드와 동일한 디자인)
    drawEmptyBoard();
  } else if (mode === "tree") {
    // Force-directed 알고리즘으로 위치 업데이트
    updateForces();

    // 화면 변환 (이동 및 줌)
    push();
    translate(width / 2 + offsetX, height / 2 + offsetY);
    scale(zoom);

    // 엣지 그리기
    drawEdges();

    // 노드 그리기
    drawNodes();

    pop();
  }

  // UI 업데이트
  updateUI();
}

// ============================================
// 4. 보드 그리기
// ============================================

// 빈 보드 그리기 (보드 모드용)
function drawEmptyBoard() {
  push();
  translate(width / 2 - boardSize / 2, height / 2 - boardSize / 2);

  // 제목
  fill(0);
  textAlign(CENTER);
  textSize(16);
  text("빈 칸을 클릭하여 수를 두세요", boardSize / 2, -30);

  // 그리드 선 그리기
  stroke(0);
  strokeWeight(2);
  noFill();

  // 세로 선
  for (let i = 1; i < 3; i++) {
    line(i * cellSize, 0, i * cellSize, boardSize);
  }

  // 가로 선
  for (let i = 1; i < 3; i++) {
    line(0, i * cellSize, boardSize, i * cellSize);
  }

  // 보드 상태 그리기 (현재 보드)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let x = j * cellSize + cellSize / 2;
      let y = i * cellSize + cellSize / 2;

      if (currentBoard[i][j] === "X") {
        stroke(231, 76, 60);
        strokeWeight(4);
        line(
          x - cellSize / 3,
          y - cellSize / 3,
          x + cellSize / 3,
          y + cellSize / 3
        );
        line(
          x + cellSize / 3,
          y - cellSize / 3,
          x - cellSize / 3,
          y + cellSize / 3
        );
      } else if (currentBoard[i][j] === "O") {
        noFill();
        stroke(52, 152, 219);
        strokeWeight(4);
        circle(x, y, cellSize * 0.6);
      }
    }
  }

  pop();
}

// 루트 노드의 보드를 큰 그리드로 표시 (트리 모드용)
function drawRootBoard() {
  if (states.length === 0) return;

  let rootState = states[0];
  let rootBoard = rootState.board;

  push();
  translate(150, height / 2); // 화면 왼쪽에 배치

  // 제목
  fill(0);
  textAlign(CENTER);
  textSize(16);
  text("현재 보드 상태", 0, -boardSize / 2 - 30);

  // 그리드 선 그리기
  stroke(0);
  strokeWeight(2);
  noFill();

  // 세로 선
  for (let i = 1; i < 3; i++) {
    line(i * cellSize, 0, i * cellSize, boardSize);
  }

  // 가로 선
  for (let i = 1; i < 3; i++) {
    line(0, i * cellSize, boardSize, i * cellSize);
  }

  // 보드 상태 그리기
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let x = j * cellSize + cellSize / 2;
      let y = i * cellSize + cellSize / 2;

      if (rootBoard[i][j] === "X") {
        stroke(231, 76, 60);
        strokeWeight(4);
        line(
          x - cellSize / 3,
          y - cellSize / 3,
          x + cellSize / 3,
          y + cellSize / 3
        );
        line(
          x + cellSize / 3,
          y - cellSize / 3,
          x - cellSize / 3,
          y + cellSize / 3
        );
      } else if (rootBoard[i][j] === "O") {
        noFill();
        stroke(52, 152, 219);
        strokeWeight(4);
        circle(x, y, cellSize * 0.6);
      }
    }
  }

  pop();
}

// 루트 노드에서 큰 보드로 연결선 그리기
function drawRootConnection() {
  if (states.length === 0) return;

  let rootState = states[0];

  // 큰 보드의 오른쪽 끝 (화면 좌표)
  let boardRightX = 150 + boardSize;
  let boardCenterY = height / 2;

  // 루트 노드의 위치 (그래프 좌표를 화면 좌표로 변환)
  let rootScreenX = width / 2 + offsetX + rootState.x * zoom;
  let rootScreenY = height / 2 + offsetY + rootState.y * zoom;

  // 연결선 그리기
  stroke(100, 100, 100);
  strokeWeight(2);
  line(boardRightX, boardCenterY, rootScreenX, rootScreenY);

  // 화살표 그리기
  let angle = atan2(rootScreenY - boardCenterY, rootScreenX - boardRightX);
  push();
  translate(rootScreenX, rootScreenY);
  rotate(angle);
  fill(100, 100, 100);
  noStroke();
  triangle(-10, 0, 0, -5, 0, 5);
  pop();
}

// ============================================
// 5. 상태 공간 트리 생성 (BFS 알고리즘)
// ============================================

// 현재 보드 상태에서 다음 가능한 상태들만 생성 (1단계만)
function generateStateSpaceTree() {
  // 기존 상태 초기화
  states = [];
  edges = [];
  forceIterations = 0; // Force-directed 반복 횟수 초기화

  // 현재 보드를 루트 노드로
  let rootState = createStateNode(copyBoard(currentBoard), null);
  states.push(rootState);

  // 게임이 끝났으면 트리 생성 안 함
  if (checkGameOver(currentBoard) !== null) {
    initializePositions();
    return;
  }

  // 다음 차례 결정
  let nextTurn = getNextTurn(currentBoard);
  let possibleMoves = getPossibleMoves(currentBoard);

  // 루트 노드의 색상 가져오기 (회색)
  let rootColor = getParentColor(rootState);

  // 루트 노드의 영역 계산
  let childCount = possibleMoves.length;
  let nodeSpacing = 180;
  let subtreeWidth = Math.max(childCount * nodeSpacing, nodeSpacing);
  let subtreeCenterX = 0; // 루트는 중앙에
  let subtreeMinX = subtreeCenterX - subtreeWidth / 2;
  let subtreeMaxX = subtreeCenterX + subtreeWidth / 2;

  // 루트 노드의 영역 설정
  rootState.subtreeBounds = {
    minX: subtreeMinX,
    maxX: subtreeMaxX,
    centerX: subtreeCenterX,
    width: subtreeWidth,
  };

  // 다음 가능한 모든 수 생성 (1단계만)
  for (let i = 0; i < possibleMoves.length; i++) {
    let move = possibleMoves[i];
    let newBoard = makeMove(currentBoard, move, nextTurn);
    let newStateNode = createStateNode(newBoard, rootState);
    states.push(newStateNode);

    // 루트의 색상 상속
    newStateNode.color = rootColor;

    // 부모-자식 관계 설정
    rootState.children.push(newStateNode);

    // 엣지 추가 (루트에서 자식으로)
    edges.push({
      from: rootState,
      to: newStateNode,
    });
  }

  // 초기 위치 배치
  initializePositions();
}

// 노드의 깊이 계산 (루트에서 얼마나 떨어져 있는지)
function getNodeDepth(node) {
  let depth = 0;
  let current = node;
  while (current.parent) {
    depth++;
    current = current.parent;
  }
  return depth;
}

// HSL을 RGB로 변환
function hslToRgb(h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;

  let c = (1 - Math.abs(2 * l - 1)) * s;
  let x = c * (1 - Math.abs(((h * 6) % 2) - 1));
  let m = l - c / 2;
  let r, g, b;

  if (h < 1 / 6) {
    r = c;
    g = x;
    b = 0;
  } else if (h < 2 / 6) {
    r = x;
    g = c;
    b = 0;
  } else if (h < 3 / 6) {
    r = 0;
    g = c;
    b = x;
  } else if (h < 4 / 6) {
    r = 0;
    g = x;
    b = c;
  } else if (h < 5 / 6) {
    r = x;
    g = 0;
    b = c;
  } else {
    r = c;
    g = 0;
    b = x;
  }

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

// 부모 노드별 색상 할당
function getParentColor(parentNode) {
  if (!parentNode) return [100, 100, 100]; // 루트 노드는 회색

  // 부모 노드가 색상이 없으면 할당
  if (!parentNode.color) {
    // 부모의 깊이와 ID에 따라 색상 결정
    let depth = getNodeDepth(parentNode);
    let hue = (depth * 60 + parentNode.id * 30) % 360; // HSL 색상환에서 회전
    parentNode.color = hslToRgb(hue, 70, 50);
  }

  return parentNode.color;
}

// 특정 노드의 자식 노드들을 추가 (기존 노드 유지)
function expandNode(parentNode) {
  // 이미 자식이 있으면 추가하지 않음
  if (parentNode.children.length > 0) {
    return;
  }

  // 게임이 끝났으면 자식 생성 안 함
  if (checkGameOver(parentNode.board) !== null) {
    return;
  }

  // 다음 차례 결정
  let nextTurn = getNextTurn(parentNode.board);
  let possibleMoves = getPossibleMoves(parentNode.board);

  // 기존 상태 맵 생성 (중복 체크용)
  let stateMap = new Map();
  for (let state of states) {
    stateMap.set(boardToString(state.board), state);
  }

  // 부모 노드의 색상 가져오기
  let parentColor = getParentColor(parentNode);

  // 부모 노드의 영역 계산 (자식 노드 수에 따라)
  let childCount = possibleMoves.length;
  let nodeSpacing = 180;
  let subtreeWidth = Math.max(childCount * nodeSpacing, nodeSpacing); // 최소 너비 보장
  let subtreeCenterX = parentNode.x;
  let subtreeMinX = subtreeCenterX - subtreeWidth / 2;
  let subtreeMaxX = subtreeCenterX + subtreeWidth / 2;

  // 부모 노드의 영역 설정
  parentNode.subtreeBounds = {
    minX: subtreeMinX,
    maxX: subtreeMaxX,
    centerX: subtreeCenterX,
    width: subtreeWidth,
  };

  // 같은 레벨의 다른 부모 노드들과 영역이 겹치지 않도록 조정
  adjustSubtreeBounds(parentNode);

  // 조정된 영역으로 다시 설정
  subtreeMinX = parentNode.subtreeBounds.minX;
  subtreeMaxX = parentNode.subtreeBounds.maxX;
  subtreeCenterX = parentNode.subtreeBounds.centerX;
  subtreeWidth = parentNode.subtreeBounds.width;

  // 자식 노드들 생성
  let newChildren = [];
  for (let i = 0; i < possibleMoves.length; i++) {
    let move = possibleMoves[i];
    let newBoard = makeMove(parentNode.board, move, nextTurn);
    let boardStr = boardToString(newBoard);

    let childNode;
    if (stateMap.has(boardStr)) {
      // 이미 존재하는 상태면 기존 노드 사용
      childNode = stateMap.get(boardStr);

      // 기존 노드가 다른 부모를 가지고 있으면, 현재 부모와의 관계만 추가
      if (childNode.parent !== parentNode) {
        // 부모-자식 관계 추가 (다중 부모 허용)
        parentNode.children.push(childNode);

        // 엣지 추가 (중복 체크)
        let edgeExists = edges.some(
          (e) =>
            (e.from === parentNode && e.to === childNode) ||
            (e.from === childNode && e.to === parentNode)
        );

        if (!edgeExists) {
          edges.push({
            from: parentNode,
            to: childNode,
          });
        }
      }
    } else {
      // 새 노드 생성
      childNode = createStateNode(newBoard, parentNode);
      states.push(childNode);

      // 부모의 색상 상속
      childNode.color = parentColor;

      // 부모 노드 아래에 배치 (부모의 영역 내에)
      let parentDepth = getNodeDepth(parentNode);
      let childDepth = parentDepth + 1;
      let levelSpacing = 200;
      let levelY = -300 + childDepth * levelSpacing;

      // 부모의 영역 내에서 균등하게 배치
      let childIndex = newChildren.length;
      let childX =
        subtreeMinX + (childIndex + 0.5) * (subtreeWidth / childCount);

      childNode.x = childX;
      childNode.y = levelY;
      childNode.vx = 0;
      childNode.vy = 0;
      childNode.fixed = false;

      newChildren.push(childNode);
    }

    // 부모-자식 관계 설정 (중복 체크)
    if (!parentNode.children.includes(childNode)) {
      parentNode.children.push(childNode);
    }

    // 엣지 추가 (중복 체크)
    let edgeExists = edges.some(
      (e) =>
        (e.from === parentNode && e.to === childNode) ||
        (e.from === childNode && e.to === parentNode)
    );

    if (!edgeExists) {
      edges.push({
        from: parentNode,
        to: childNode,
      });
    }
  }

  // Force-directed 반복 횟수 초기화 (새 노드 배치를 위해)
  forceIterations = 0;
}

// 부모 노드의 영역을 다른 부모 노드들과 겹치지 않도록 조정
function adjustSubtreeBounds(parentNode) {
  let depth = getNodeDepth(parentNode);
  let childDepth = depth + 1;

  // 같은 레벨의 다른 부모 노드들 찾기
  let siblings = states.filter(
    (s) => getNodeDepth(s) === depth && s !== parentNode && s.subtreeBounds
  );

  // 이미 같은 레벨에 있는 자식 노드들 찾기 (다른 부모의 자식들)
  let existingChildren = states.filter(
    (s) => getNodeDepth(s) === childDepth && s.parent && s.parent !== parentNode
  );

  // 겹치는 영역이 있으면 조정
  let bounds = parentNode.subtreeBounds;
  let padding = 20; // 영역 간 최소 간격

  for (let sibling of siblings) {
    if (sibling.subtreeBounds) {
      let sBounds = sibling.subtreeBounds;
      // 오른쪽으로 겹치면 오른쪽으로 이동
      if (
        bounds.minX < sBounds.maxX + padding &&
        bounds.maxX > sBounds.minX - padding
      ) {
        let newMinX = sBounds.maxX + padding;
        let shift = newMinX - bounds.minX;
        bounds.minX = newMinX;
        bounds.maxX += shift;
        bounds.centerX += shift / 2;
      }
    }
  }

  // 기존 자식 노드들과 겹치지 않도록
  if (existingChildren.length > 0) {
    existingChildren.sort((a, b) => a.x - b.x);
    let rightmostChild = existingChildren[existingChildren.length - 1];
    if (bounds.minX < rightmostChild.x + 100) {
      let newMinX = rightmostChild.x + 100;
      let shift = newMinX - bounds.minX;
      bounds.minX = newMinX;
      bounds.maxX += shift;
      bounds.centerX += shift / 2;
    }
  }
}

// 상태 노드 생성
function createStateNode(board, parent) {
  return {
    id: states.length,
    board: board, // 3x3 보드 상태
    parent: parent, // 부모 상태 (트리 구조)
    children: [], // 자식 상태들
    x: 0, // 화면 x 좌표
    y: 0, // 화면 y 좌표
    vx: 0, // x 방향 속도
    vy: 0, // y 방향 속도
    expanded: false, // 자식 노드가 확장되었는지 여부
    color: null, // 노드 색상 (부모로부터 상속)
    gameResult: checkGameOver(board), // 게임 결과 ('X', 'O', 'draw', null)
    subtreeBounds: null, // 자식 노드들의 영역 {minX, maxX, centerX, width}
  };
}

// 보드 복사
function copyBoard(board) {
  let newBoard = [];
  for (let i = 0; i < 3; i++) {
    newBoard[i] = [...board[i]];
  }
  return newBoard;
}

// 보드를 문자열로 변환 (중복 체크용)
function boardToString(board) {
  let str = "";
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      str += board[i][j] || " ";
    }
  }
  return str;
}

// 다음 차례 결정
function getNextTurn(board) {
  let xCount = 0;
  let oCount = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i][j] === "X") xCount++;
      if (board[i][j] === "O") oCount++;
    }
  }
  return xCount <= oCount ? "X" : "O";
}

// 가능한 모든 수 찾기
function getPossibleMoves(board) {
  let moves = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i][j] === null) {
        moves.push({ row: i, col: j });
      }
    }
  }
  return moves;
}

// 수 두기
function makeMove(board, move, player) {
  // 보드 복사
  let newBoard = copyBoard(board);
  newBoard[move.row][move.col] = player;
  return newBoard;
}

// 게임 종료 체크 및 결과 반환
function checkGameOver(board) {
  // 가로 체크
  for (let i = 0; i < 3; i++) {
    if (
      board[i][0] &&
      board[i][0] === board[i][1] &&
      board[i][1] === board[i][2]
    ) {
      return board[i][0]; // 승자 반환 ('X' 또는 'O')
    }
  }

  // 세로 체크
  for (let j = 0; j < 3; j++) {
    if (
      board[0][j] &&
      board[0][j] === board[1][j] &&
      board[1][j] === board[2][j]
    ) {
      return board[0][j]; // 승자 반환 ('X' 또는 'O')
    }
  }

  // 대각선 체크
  if (
    board[0][0] &&
    board[0][0] === board[1][1] &&
    board[1][1] === board[2][2]
  ) {
    return board[0][0]; // 승자 반환
  }
  if (
    board[0][2] &&
    board[0][2] === board[1][1] &&
    board[1][1] === board[2][0]
  ) {
    return board[1][1]; // 승자 반환
  }

  // 보드가 가득 찼는지 체크
  let isFull = true;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[i][j] === null) {
        isFull = false;
      }
    }
  }

  if (isFull) {
    return "draw"; // 무승부
  }

  return null; // 게임 계속
}

// ============================================
// 6. Force-directed Graph Drawing 알고리즘
// ============================================

// 계층적 레이아웃: 각 레벨별로 노드들을 그룹화
function organizeByLevels() {
  let levels = {}; // { 깊이: [노드들] }

  for (let state of states) {
    let depth = getNodeDepth(state);
    if (!levels[depth]) {
      levels[depth] = [];
    }
    levels[depth].push(state);
  }

  return levels;
}

// 초기 위치 배치 (계층적 레이아웃: 위에서 아래로)
function initializePositions() {
  if (states.length === 0) return;

  // 레벨별로 노드 그룹화
  let levels = organizeByLevels();
  let levelHeights = {}; // 각 레벨의 y 좌표
  let levelSpacing = 200; // 레벨 간 간격

  // 루트 노드 (깊이 0)를 위쪽에 배치
  let rootState = states[0];
  rootState.x = 0;
  rootState.y = -300; // 위쪽에 배치
  rootState.vx = 0;
  rootState.vy = 0;
  rootState.fixed = false; // Force-directed에서 y만 고정

  // 각 레벨의 y 좌표 계산
  let maxDepth = Math.max(...Object.keys(levels).map(Number));
  for (let depth = 0; depth <= maxDepth; depth++) {
    levelHeights[depth] = -300 + depth * levelSpacing;
  }

  // 각 레벨의 노드들을 배치
  for (let depth in levels) {
    let nodesAtLevel = levels[depth];
    let levelY = levelHeights[depth];

    for (let i = 0; i < nodesAtLevel.length; i++) {
      let node = nodesAtLevel[i];
      // 루트 노드는 이미 배치됨
      if (node === rootState) continue;

      // 부모 노드가 있고 영역이 설정되어 있으면 부모의 영역 내에 배치
      if (node.parent && node.parent.subtreeBounds) {
        let bounds = node.parent.subtreeBounds;
        let siblings = node.parent.children;
        let siblingIndex = siblings.indexOf(node);

        if (siblingIndex >= 0 && siblings.length > 0) {
          // 부모의 영역 내에서 균등하게 배치
          let childCount = siblings.length;
          let childX =
            bounds.minX + (siblingIndex + 0.5) * (bounds.width / childCount);
          node.x = childX;
        } else {
          // 부모의 중심에 배치
          node.x = bounds.centerX;
        }
      } else {
        // 부모가 없거나 영역이 없으면 기본 배치
        let levelWidth = nodesAtLevel.length * 180;
        let startX = -levelWidth / 2;
        node.x = startX + i * 180;
      }

      node.y = levelY;
      node.vx = 0;
      node.vy = 0;
      node.fixed = false;
    }
  }
}

// Force-directed 알고리즘: 힘 계산 및 위치 업데이트
let forceIterations = 0;
const maxForceIterations = 200; // 일정 횟수 후 고정

function updateForces() {
  if (states.length === 0) return;

  // 일정 횟수 후 자식 노드들 고정
  if (forceIterations < maxForceIterations) {
    forceIterations++;
  } else {
    // 모든 노드 고정
    for (let state of states) {
      state.fixed = true;
    }
    return; // 고정되면 더 이상 업데이트 안 함
  }

  // 모든 노드의 힘 초기화
  for (let state of states) {
    if (!state.fixed) {
      state.fx = 0; // x 방향 힘
      state.fy = 0; // y 방향 힘
    }
  }

  // 1. 반발력: 같은 레벨의 노드들에 대해서만 (x 방향만)
  for (let i = 0; i < states.length; i++) {
    for (let j = i + 1; j < states.length; j++) {
      let state1 = states[i];
      let state2 = states[j];

      // 같은 레벨의 노드들에 대해서만 반발력 적용
      let depth1 = getNodeDepth(state1);
      let depth2 = getNodeDepth(state2);

      if (depth1 !== depth2) continue; // 다른 레벨이면 스킵
      if (state1.fixed && state2.fixed) continue;

      let dx = state2.x - state1.x;
      let distance = Math.abs(dx);

      if (distance > 0) {
        // 같은 레벨 내에서 x 방향 반발력 적용 (거리 제한 제거)
        // 이상적인 간격(180)을 유지하도록 조정
        let idealDistance = 180;
        let force;

        if (distance < idealDistance) {
          // 너무 가까우면 밀어내기
          force = repulsionForce / (distance * distance);
        } else {
          // 너무 멀면 약하게 당기기 (균등 간격 유지)
          force = (distance - idealDistance) * springConstant * 0.5;
        }

        let fx = (dx / distance) * force;

        if (!state1.fixed) {
          state1.fx -= fx;
        }
        if (!state2.fixed) {
          state2.fx += fx;
        }
      }
    }
  }

  // 2. 인력: 부모-자식 관계에 대해 (x 방향만, y는 레벨로 고정)
  for (let edge of edges) {
    let state1 = edge.from;
    let state2 = edge.to;

    // 부모-자식 관계인지 확인
    let isParentChild =
      state1.children.includes(state2) || state2.children.includes(state1);

    if (isParentChild) {
      // 부모-자식 관계: 부모의 중심으로 약하게 당기기
      let parent = state1.children.includes(state2) ? state1 : state2;
      let child = state1.children.includes(state2) ? state2 : state1;

      if (parent.subtreeBounds) {
        // 부모의 영역 중심으로 당기기
        let targetX = parent.subtreeBounds.centerX;
        let dx = child.x - targetX;
        let force = dx * springConstant * 0.05; // 약한 인력

        if (!child.fixed) {
          child.fx -= force;
        }
      } else {
        // 영역이 없으면 부모의 x 좌표에 맞춤
        let dx = child.x - parent.x;
        let force = dx * springConstant * 0.1;

        if (!child.fixed) {
          child.fx -= force;
        }
      }
    }
  }

  // 3. 영역 제한: 자식 노드들이 부모의 영역을 벗어나지 않도록
  for (let state of states) {
    if (state.parent && state.parent.subtreeBounds && !state.fixed) {
      let bounds = state.parent.subtreeBounds;
      let margin = 25; // 영역 경계에서의 여유 공간

      // 왼쪽 경계를 벗어나면 오른쪽으로 밀기
      if (state.x < bounds.minX + margin) {
        let force = (bounds.minX + margin - state.x) * 0.5;
        state.fx += force;
      }

      // 오른쪽 경계를 벗어나면 왼쪽으로 밀기
      if (state.x > bounds.maxX - margin) {
        let force = (bounds.maxX - margin - state.x) * 0.5;
        state.fx += force;
      }
    }
  }

  // 4. 위치 업데이트 (속도 기반) - 고정되지 않은 노드만
  for (let state of states) {
    if (!state.fixed) {
      // 힘을 속도에 적용
      state.vx += state.fx * 0.01;
      state.vy += state.fy * 0.01;

      // 마찰 적용
      state.vx *= damping;
      state.vy *= damping;

      // 위치 업데이트 (y는 레벨에 따라 고정, x만 조정)
      let depth = getNodeDepth(state);
      let levelY = -300 + depth * 200; // 레벨별 y 좌표 고정

      state.x += state.vx;
      state.y = levelY; // y는 항상 레벨에 맞춰 고정
    }
  }
}

// ============================================
// 7. 시각화 함수들
// ============================================

// 엣지 그리기
function drawEdges() {
  for (let edge of edges) {
    // 모든 엣지를 검정색으로
    stroke(0, 0, 0);
    strokeWeight(2);

    line(edge.from.x, edge.from.y, edge.to.x, edge.to.y);
  }
}

// 노드 그리기
function drawNodes() {
  for (let state of states) {
    drawStateNode(state);
  }
}

// 상태 노드 하나 그리기
function drawStateNode(state) {
  push();
  translate(state.x, state.y);

  // 게임 결과에 따른 노드 외곽 동그라미 (승리 표시)
  if (state.gameResult === "X") {
    // X 승리: 빨간색 동그라미
    noFill();
    stroke(231, 76, 60);
    strokeWeight(4);
    circle(0, 0, 60);
  } else if (state.gameResult === "O") {
    // O 승리: 파란색 동그라미
    noFill();
    stroke(52, 152, 219);
    strokeWeight(4);
    circle(0, 0, 60);
  } else if (state.gameResult === "draw") {
    // 무승부: 회색 동그라미
    noFill();
    stroke(150, 150, 150);
    strokeWeight(4);
    circle(0, 0, 60);
  }

  // 선택된 노드 강조
  if (selectedState === state) {
    fill(255, 255, 0, 100);
    noStroke();
    circle(0, 0, 50);
  }

  // 노드 배경
  fill(255);

  // 노드 테두리는 검정색으로 통일
  stroke(0);
  strokeWeight(2);

  rectMode(CENTER);
  rect(0, 0, 50, 50);

  // 3x3 보드 그리기
  let cellSize = 12;
  let startX = -18;
  let startY = -18;

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let x = startX + j * cellSize;
      let y = startY + i * cellSize;

      // 셀 배경
      fill(240);
      noStroke();
      rect(x + cellSize / 2, y + cellSize / 2, cellSize - 1, cellSize - 1);

      // X 또는 O 표시
      if (state.board[i][j] === "X") {
        stroke(231, 76, 60);
        strokeWeight(2);
        line(x + 2, y + 2, x + cellSize - 2, y + cellSize - 2);
        line(x + cellSize - 2, y + 2, x + 2, y + cellSize - 2);
      } else if (state.board[i][j] === "O") {
        noFill();
        stroke(52, 152, 219);
        strokeWeight(2);
        circle(x + cellSize / 2, y + cellSize / 2, cellSize - 4);
      }
    }
  }

  // 게임 결과 텍스트 표시 (동그라미로 이미 표시되므로 작은 텍스트로만)
  if (state.gameResult) {
    push();
    // 텍스트 설정
    textAlign(CENTER, CENTER);
    textSize(7);
    fill(255, 255, 255); // 흰색 텍스트

    if (state.gameResult === "X") {
      // 빨간색 반투명 배경
      fill(231, 76, 60, 200);
      noStroke();
      rect(0, 35, 40, 10);
      fill(255, 255, 255); // 흰색 텍스트
      text("X 승", 0, 35);
    } else if (state.gameResult === "O") {
      // 파란색 반투명 배경
      fill(52, 152, 219, 200);
      noStroke();
      rect(0, 35, 40, 10);
      fill(255, 255, 255); // 흰색 텍스트
      text("O 승", 0, 35);
    } else if (state.gameResult === "draw") {
      // 회색 반투명 배경
      fill(150, 150, 150, 200);
      noStroke();
      rect(0, 35, 40, 10);
      fill(255, 255, 255); // 흰색 텍스트
      text("무승", 0, 35);
    }

    pop();
  }

  pop();
}

// ============================================
// 8. 마우스 이벤트 처리
// ============================================

function mousePressed() {
  if (mode === "board") {
    // 보드 모드: 칸 클릭 처리
    handleBoardClick();
  } else if (mode === "tree") {
    // 트리 모드: 노드 클릭 또는 드래그
    let clickedNode = getNodeAt(mouseX, mouseY);

    if (clickedNode) {
      // 노드를 클릭한 경우: 해당 노드의 자식 노드들 확장
      expandNode(clickedNode);
      clickedNode.expanded = true;
      selectedState = clickedNode;
    } else {
      // 노드가 아닌 곳 클릭: 드래그 시작
      isDragging = true;
      lastMouseX = mouseX;
      lastMouseY = mouseY;
      selectedState = null;
    }
  }
}

// 보드 클릭 처리 (보드 모드에서 빈 공간 클릭 시)
function handleBoardClick() {
  // 보드 모드에서는 화면 중앙에 보드가 있음
  let boardX = width / 2 - boardSize / 2;
  let boardY = height / 2 - boardSize / 2;

  let x = mouseX - boardX;
  let y = mouseY - boardY;

  if (x < 0 || x > boardSize || y < 0 || y > boardSize) {
    return;
  }

  // 클릭한 칸 계산
  let col = Math.floor(x / cellSize);
  let row = Math.floor(y / cellSize);

  // 빈 칸인지 확인
  if (currentBoard[row][col] !== null) {
    return;
  }

  // 수 두기
  currentBoard[row][col] = currentPlayer;

  // 게임 종료 체크
  let result = checkGameOver(currentBoard);
  if (result !== null) {
    gameOver = true;
    gameResult = result;
    return;
  }

  // 상태 공간 트리 생성 및 표시
  generateStateSpaceTree();
  mode = "tree";

  // 화면 초기화
  offsetX = 0;
  offsetY = 0;
  zoom = 1;
}

function mouseDragged() {
  if (mode === "tree" && isDragging) {
    let dx = mouseX - lastMouseX;
    let dy = mouseY - lastMouseY;

    // 줌을 고려한 이동
    offsetX += dx / zoom;
    offsetY += dy / zoom;

    lastMouseX = mouseX;
    lastMouseY = mouseY;
  }
}

function mouseReleased() {
  isDragging = false;
}

function mouseWheel(event) {
  if (mode === "tree") {
    // 줌 인/아웃
    let zoomFactor = 1.1;
    if (event.delta > 0) {
      zoom /= zoomFactor;
    } else {
      zoom *= zoomFactor;
    }
    zoom = constrain(zoom, 0.1, 5);
    return false;
  }
}

// 클릭한 위치의 노드 찾기
function getNodeAt(x, y) {
  // 화면 좌표를 그래프 좌표로 변환
  let graphX = (x - width / 2 - offsetX) / zoom;
  let graphY = (y - height / 2 - offsetY) / zoom;

  for (let state of states) {
    let dx = graphX - state.x;
    let dy = graphY - state.y;
    let distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < 30) {
      return state;
    }
  }
  return null;
}

// 키보드 이벤트
function keyPressed() {
  if (key === "r" || key === "R") {
    if (gameOver) {
      // 게임 재시작
      gameOver = false;
      gameResult = null;
      mode = "board";
      states = [];
      edges = [];
      currentBoard = [
        [null, null, null],
        [null, null, null],
        [null, null, null],
      ];
      currentPlayer = "X";
    } else if (mode === "tree") {
      // 레이아웃 재계산
      initializePositions();
    }
  } else if (key === "b" || key === "B") {
    // 보드 모드로 돌아가기
    gameOver = false;
    gameResult = null;
    mode = "board";
    states = [];
    edges = [];
    // 보드 초기화
    currentBoard = [
      [null, null, null],
      [null, null, null],
      [null, null, null],
    ];
    currentPlayer = "X";
  }
}

// 게임 종료 오버레이 그리기
function drawGameOverOverlay() {
  // 반투명 배경
  fill(0, 0, 0, 180);
  noStroke();
  rect(0, 0, width, height);

  // 결과 메시지 박스
  let boxWidth = 400;
  let boxHeight = 200;
  let boxX = (width - boxWidth) / 2;
  let boxY = (height - boxHeight) / 2;

  fill(255);
  stroke(0);
  strokeWeight(3);
  rect(boxX, boxY, boxWidth, boxHeight);

  // 결과 텍스트
  fill(0);
  textAlign(CENTER, CENTER);
  textSize(32);

  let resultText = "";
  if (gameResult === "X") {
    resultText = "X 승리!";
    fill(231, 76, 60); // 빨간색
  } else if (gameResult === "O") {
    resultText = "O 승리!";
    fill(52, 152, 219); // 파란색
  } else if (gameResult === "draw") {
    resultText = "무승부!";
    fill(100, 100, 100); // 회색
  }

  text(resultText, width / 2, boxY + 60);

  // 안내 텍스트
  fill(0);
  textSize(16);
  text("R 키를 눌러 재시작", width / 2, boxY + 120);
}

// ============================================
// 9. UI 업데이트
// ============================================

function updateUI() {
  if (mode === "tree") {
    document.getElementById("stateCount").textContent = states.length;
    document.getElementById("edgeCount").textContent = edges.length;
  } else {
    document.getElementById("stateCount").textContent = "0";
    document.getElementById("edgeCount").textContent = "0";
  }
}

// ============================================
// 게임 완료!
// ============================================
// 사용한 자료구조:
// - 배열 (Array): states, edges
// - 트리 (Tree): 상태 공간 트리 구조
// - 그래프 (Graph): 인접 리스트 (edges 배열)
// - Map: 중복 상태 체크
// - 큐 (Queue): BFS 알고리즘
//
// 사용한 알고리즘:
// - BFS (너비 우선 탐색): 상태 공간 트리 생성
// - Force-directed Graph Drawing: 그래프 레이아웃
// - 물리 시뮬레이션: 힘 계산 및 위치 업데이트
// ============================================
