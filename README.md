# Shield — Discord Security Bot

솔이봇류 디스코드 서버 보안 봇. 위어드호스트 무료 봇 서버 (Node.js)에서 그대로 동작하도록 순수 JavaScript로 작성.

## 위어드호스트 배포 (5분)

1. **봇 생성** — https://discord.com/developers/applications
   - Bot 탭에서 Privileged Gateway Intents 3개 다 켜기 (Presence, Server Members, Message Content)
   - 토큰 + Application ID 복사
2. **봇 초대** — OAuth2 URL Generator에서 scopes: `bot`, `applications.commands` + 권한:
   `Manage Roles, Manage Channels, Kick Members, Ban Members, Moderate Members, Manage Messages, Manage Webhooks, View Audit Log, Read Message History, Send Messages, Embed Links, Attach Files`
   - 초대 후 **봇 역할을 다른 역할들 위로 올리기**
3. **위어드호스트 봇 서버 생성** — https://weirdhost.xyz → 무료 봇 서버 신청 → Node.js 선택
4. **코드 업로드** — 두 가지 방법 중 선택:
   - **A. 콘솔에서 git clone**: 위어드호스트 콘솔에서 `git clone https://github.com/asp1-rin/shield .`
   - **B. SFTP / 파일관리자**: GitHub에서 ZIP 다운받아 통째로 업로드
5. **Additional Node.js packages** 칸에 다음 붙여넣기 (띄어쓰기 구분):
   ```
   better-sqlite3 discord.js dotenv nanoid node-cron pino pino-pretty string-similarity zod
   ```
6. **환경변수 설정** (위어드호스트 패널):
   ```
   DISCORD_TOKEN=<봇 토큰>
   DISCORD_CLIENT_ID=<애플리케이션 ID>
   DEPLOY_COMMANDS_ON_START=1
   ```
   `DEPLOY_COMMANDS_ON_START=1`은 첫 시작 때만 켜두면 슬래시 명령어가 자동 등록됨. 그 다음엔 0으로 바꾸거나 지워도 됨.
7. **시작 파일**: `index.js` (위어드호스트 기본값)
8. **서버 시작** → 디스코드에서 `/setup` 실행
9. **달력에 7일 갱신 알람 등록** ← 안 하면 위어드호스트가 봇을 정지시킴

## 기능 요약

- **레이드 방어**: 대량 입장 감지 + 자동 verification level 상승, 신규 계정 차단, 닉/아바타 중복 감지, 대량 탈퇴 알림
- **입장 인증**: 버튼 + 캡차 모달, 자동 역할 부여, 닉네임 규칙 강제, 환영 메시지
- **스팸 방어**: 메시지 속도, 동일 메시지/채널 도배, 대량 멘션, 대문자/이모지 도배
- **콘텐츠 필터**: 초대 링크 자동 삭제(화이트리스트), 피싱 도메인 자동 차단(6시간마다 갱신), 금칙어
- **자동 처벌**: warn 누적 단계별 escalation(timeout → kick → ban), 사유 필수, 임시 차단 자동 해제
- **로깅**: 멤버 입퇴장 / 메시지 수정·삭제 / 역할·채널·권한 변경 / 음성 입퇴장 (카테고리별 채널 설정)
- **관리자 보호**: 위험 권한 자동 회수, 채널/역할 삭제 시 자동 복구 시도, 봇 추가 자동 격리, 긴급 lockdown
- **모더레이션 도구**: 모더 메모, 신고, 대량 삭제, 권한 tier (helper/mod/admin)
- **유저 관리**: 유저 조회, 의심 계정 자동 플래그, 자체 공유 블랙리스트(디스코드 채널을 bus로 사용)
- **운영**: 슬래시 setup, 헬프, /stats, 서버 구조 자동 백업(매일), 티켓

## 슬래시 명령어 (22개)

| 카테고리 | 명령어 |
|---|---|
| 설정 | `/setup`, `/config get·set`, `/logging set·unset·list`, `/help` |
| 인증·필터 | `/verify`, `/filter word·invite·phishing-refresh`, `/blacklist add·remove·check·subscribe·trust·untrust·sync·export` |
| 처벌 | `/warn`, `/timeout`, `/kick`, `/ban` (tempban 포함), `/unban`, `/modlogs` |
| 모더 도구 | `/note add·list·remove`, `/report`, `/purge`, `/userinfo`, `/lockdown`, `/unlockdown` |
| 운영 | `/backup create·list·get`, `/ticket panel·close`, `/stats` |

## 구조

```
index.js                  진입점 (위어드호스트가 자동 실행)
package.json              dependencies만 — 빌드 단계 없음
src/
  index.js                bot 부트스트랩 (migrate + 이벤트 로드 + 로그인)
  bot.js                  Client 생성
  deploy-commands.js      슬래시 명령어 디스코드 등록
  config/                 env, intents, constants
  core/                   logger, permissions, i18n, embeds, cache, time, shutdown, errors
  db/
    client.js             better-sqlite3 + WAL
    migrate.js            번호순 .sql 적용
    migrations/*.sql
    repos/                테이블당 한 파일
  events/                 Gateway 이벤트
  commands/               슬래시 명령어
  interactions/           버튼/모달
  features/               안티레이드 / 인증 / 안티스팸 / 필터 / 처벌 / 로깅 / 관리자보호 / 티켓 / 백업 / 블랙리스트 / 통계
  scheduler/index.js      node-cron (tempban·백업·피싱갱신·블랙리스트 sync·캐시 GC)
  locales/en.json
data/                     shield.db (자동 생성, 영구 디스크에 보존)
```

## 로컬에서 돌리기

```bash
cp .env.example .env       # DISCORD_TOKEN, DISCORD_CLIENT_ID 채우기
npm install
npm run deploy:commands    # 슬래시 명령어 등록 (한 번만)
npm start
```

## 주의사항

- **봇 role hierarchy**: 봇 역할이 처벌·복구 대상 역할들보다 위에 있어야 동작
- **채널/역할 auto-restore는 best-effort**: 권한 오버라이트가 미세하게 다를 수 있음
- **`/purge`는 14일 이내 메시지만**: 디스코드 API 제한
- **피싱 리스트는 6시간마다 갱신**: 신생 도메인은 즉시 차단 안 될 수 있음
- **블랙리스트 bus의 ban severity는 trusted source만 적용**: 무단 ban-bomb 방지
- **위어드호스트 7일 갱신** 잊지 말기
