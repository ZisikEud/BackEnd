#!/usr/bin/env python3
# -*- coding: utf-8 -*-

from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill
from openpyxl.utils import get_column_letter

# 테이블 정의
tables = [
    {
        "table_name": "account",
        "table_description": "계정 정보 (상위 테이블)",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "계정 고유 ID"),
            ("account_id", "VARCHAR(255)", "", "", "로그인 아이디"),
            ("password", "VARCHAR(255)", "", "", "비밀번호 (암호화)"),
            ("email", "VARCHAR(255)", "", "", "이메일 주소"),
            ("username", "VARCHAR(255)", "", "", "사용자명"),
            ("create_at", "DATETIME", "", "", "생성 일시"),
            ("update_at", "DATETIME", "", "", "수정 일시"),
            ("user_profile_id", "BIGINT", "FK", "", "사용자 프로필 ID"),
            ("role", "VARCHAR(50)", "", "", "권한 (USER, ROLE_ADMIN, MANAGER)"),
        ]
    },
    {
        "table_name": "local_account",
        "table_description": "로컬 계정 (Account 상속)",
        "columns": [
            ("id", "BIGINT", "PK, FK", "", "계정 ID (account.id 참조)"),
        ]
    },
    {
        "table_name": "oauth_account",
        "table_description": "OAuth 계정 (Account 상속)",
        "columns": [
            ("id", "BIGINT", "PK, FK", "", "계정 ID (account.id 참조)"),
            ("provider", "VARCHAR(255)", "", "", "OAuth 제공자 (google, kakao 등)"),
            ("provider_userid", "VARCHAR(255)", "", "", "OAuth 제공자 사용자 ID"),
            ("access_token", "VARCHAR(255)", "", "", "액세스 토큰"),
            ("refresh_token", "VARCHAR(255)", "", "", "리프레시 토큰"),
            ("linked_at", "DATETIME", "", "", "OAuth 연동 일시"),
        ]
    },
    {
        "table_name": "user_profile",
        "table_description": "사용자 프로필 정보",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "프로필 고유 ID"),
            ("account_id", "BIGINT", "", "", "계정 ID"),
            ("nickname", "VARCHAR(255)", "", "", "닉네임"),
            ("profile_image_url", "VARCHAR(255)", "", "", "프로필 이미지 URL"),
            ("bio", "VARCHAR(255)", "", "", "자기소개"),
            ("streak_days", "INT", "", "DEFAULT 0", "연속 독서 일수"),
            ("max_streak_days", "INT", "", "DEFAULT 0", "최대 연속 독서 일수"),
            ("last_reading_date", "DATE", "", "", "마지막 독서 일자"),
            ("created_at", "DATETIME", "", "", "생성 일시"),
            ("updated_at", "DATETIME", "", "", "수정 일시"),
        ]
    },
    {
        "table_name": "book",
        "table_description": "도서 정보",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "도서 고유 ID"),
            ("isbn", "VARCHAR(255)", "", "", "ISBN"),
            ("title", "VARCHAR(255)", "", "", "도서 제목"),
            ("author", "VARCHAR(255)", "", "", "저자"),
            ("category", "VARCHAR(255)", "", "", "카테고리"),
            ("genre", "VARCHAR(255)", "", "", "장르 태그"),
            ("image_url", "VARCHAR(255)", "", "", "대표 이미지 URL"),
            ("description", "LONGTEXT", "", "", "도서 설명"),
            ("publisher", "VARCHAR(255)", "", "", "출판사"),
            ("published_date", "DATETIME", "", "", "출간일"),
            ("total_pages", "INT", "", "", "총 페이지 수"),
            ("rating", "DOUBLE", "", "", "평균 별점"),
            ("aladin_item_id", "VARCHAR(255)", "", "", "알라딘 API 연동 ID"),
            ("is_manual_entry", "BOOLEAN", "", "", "직접 등록 여부"),
            ("created_at", "DATETIME", "", "", "생성 일시"),
        ]
    },
    {
        "table_name": "book_progress",
        "table_description": "독서 진행 상황",
        "columns": [
            ("book_id", "BIGINT", "PK", "", "도서 ID"),
            ("account_id", "BIGINT", "PK", "", "계정 ID"),
            ("reading_start_date", "DATETIME", "", "", "독서 시작 일시"),
            ("reading_time", "TIME", "", "", "독서 시간"),
            ("tasks", "INT", "", "", "완료 태스크 수"),
        ]
    },
    {
        "table_name": "commit",
        "table_description": "독서 커밋 (메모)",
        "columns": [
            ("id", "BIGINT", "PK", "", "커밋 고유 ID"),
            ("book_id", "BIGINT", "", "", "도서 ID"),
            ("account_id", "BIGINT", "", "", "계정 ID"),
            ("contents", "VARCHAR(255)", "", "", "커밋 내용"),
        ]
    },
    {
        "table_name": "recode",
        "table_description": "독서 기록",
        "columns": [
            ("id", "BIGINT", "PK", "", "기록 고유 ID"),
            ("book_id", "BIGINT", "", "", "도서 ID"),
            ("account_id", "BIGINT", "", "", "계정 ID"),
            ("reading_time", "TIME", "", "", "독서 시간"),
            ("recode_date", "DATETIME", "", "", "기록 일시"),
            ("start_page", "INT", "", "", "시작 페이지"),
            ("end_page", "INT", "", "", "종료 페이지"),
        ]
    },
    {
        "table_name": "post",
        "table_description": "게시글",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "게시글 고유 ID"),
            ("title", "VARCHAR(255)", "", "", "제목"),
            ("content", "LONGTEXT", "", "", "내용"),
            ("reg_date", "DATETIME", "NOT NULL", "", "등록 일시"),
            ("account_id", "BIGINT", "FK", "", "작성자 계정 ID"),
        ]
    },
    {
        "table_name": "comment",
        "table_description": "댓글",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "댓글 고유 ID"),
            ("author", "VARCHAR(255)", "NOT NULL", "", "작성자"),
            ("password", "VARCHAR(255)", "NOT NULL", "", "비밀번호"),
            ("content", "VARCHAR(255)", "NOT NULL", "", "댓글 내용"),
            ("post_id", "BIGINT", "FK, INDEX", "", "게시글 ID"),
        ]
    },
    {
        "table_name": "user_library",
        "table_description": "사용자 서재",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "서재 항목 고유 ID"),
            ("account_id", "BIGINT", "UNIQUE", "", "계정 ID (복합 유니크)"),
            ("book_id", "BIGINT", "UNIQUE", "", "도서 ID (복합 유니크)"),
            ("status", "VARCHAR(50)", "", "", "상태 (PLAN_TO_READ, READING, COMPLETE)"),
            ("current_page", "INT", "", "DEFAULT 0", "현재 페이지"),
            ("user_rating", "INT", "", "", "사용자 별점 (1-5)"),
            ("registered_at", "DATETIME", "", "", "등록 일시"),
            ("started_at", "DATETIME", "", "", "독서 시작 일시"),
            ("completed_at", "DATETIME", "", "", "완독 일시"),
            ("reread_count", "INT", "", "DEFAULT 0", "재독 횟수"),
        ]
    },
    {
        "table_name": "flow_session",
        "table_description": "플로우(집중) 세션",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "세션 고유 ID"),
            ("account_id", "BIGINT", "", "", "계정 ID"),
            ("user_library_id", "BIGINT", "", "", "서재 항목 ID"),
            ("start_time", "DATETIME", "", "", "시작 시간"),
            ("end_time", "DATETIME", "", "", "종료 시간"),
            ("duration", "BIGINT", "", "", "독서 시간 (초)"),
            ("start_page", "INT", "", "", "시작 페이지"),
            ("end_page", "INT", "", "", "종료 페이지"),
            ("video_url", "VARCHAR(255)", "", "", "영상 모드 URL"),
            ("session_date", "DATE", "", "", "세션 날짜"),
        ]
    },
    {
        "table_name": "flow_memo",
        "table_description": "플로우 세션 중 메모",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "메모 고유 ID"),
            ("flow_session_id", "BIGINT", "", "", "플로우 세션 ID"),
            ("content", "LONGTEXT", "", "", "메모 내용"),
            ("created_at", "DATETIME", "", "", "생성 일시"),
            ("page_number", "INT", "", "", "페이지 번호"),
        ]
    },
    {
        "table_name": "book_note",
        "table_description": "독서 노트",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "노트 고유 ID"),
            ("user_library_id", "BIGINT", "UNIQUE", "", "서재 항목 ID (1:1 관계)"),
            ("note_type", "VARCHAR(50)", "", "", "노트 유형 (FREE, TEMPLATE)"),
            ("content", "LONGTEXT", "", "", "노트 내용"),
            ("created_at", "DATETIME", "", "", "생성 일시"),
            ("updated_at", "DATETIME", "", "", "수정 일시"),
        ]
    },
    {
        "table_name": "literary_card",
        "table_description": "문학 카드 (홈화면 문구)",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "카드 고유 ID"),
            ("type", "VARCHAR(50)", "", "", "유형 (DAILY, WEEKLY)"),
            ("content", "LONGTEXT", "", "", "문구 내용"),
            ("author", "VARCHAR(255)", "", "", "저자"),
            ("source", "VARCHAR(255)", "", "", "출처"),
            ("display_date", "DATE", "", "", "표시 날짜"),
            ("created_by", "BIGINT", "", "", "생성자 ID"),
            ("created_at", "DATETIME", "", "", "생성 일시"),
        ]
    },
    {
        "table_name": "mail",
        "table_description": "메일 (알림)",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "메일 고유 ID"),
            ("recipient_id", "BIGINT", "", "", "수신자 ID"),
            ("type", "VARCHAR(50)", "", "", "유형 (NOTICE, PERSONAL, FEEDBACK_RESPONSE)"),
            ("title", "VARCHAR(255)", "", "", "제목"),
            ("content", "LONGTEXT", "", "", "내용"),
            ("is_read", "BOOLEAN", "", "DEFAULT FALSE", "읽음 여부"),
            ("created_at", "DATETIME", "", "", "생성 일시"),
        ]
    },
    {
        "table_name": "feedback",
        "table_description": "피드백 (건의사항)",
        "columns": [
            ("id", "BIGINT", "PK", "AUTO_INCREMENT", "피드백 고유 ID"),
            ("sender_id", "BIGINT", "", "", "발신자 ID"),
            ("subject", "VARCHAR(255)", "", "", "제목"),
            ("content", "LONGTEXT", "", "", "내용"),
            ("status", "VARCHAR(50)", "", "", "상태 (PENDING, REVIEWED, RESOLVED)"),
            ("created_at", "DATETIME", "", "", "생성 일시"),
        ]
    },
]

# Enum 정의
enums = [
    {
        "enum_name": "Role",
        "description": "사용자 권한",
        "values": [
            ("USER", "일반 사용자"),
            ("ROLE_ADMIN", "관리자"),
            ("MANAGER", "매니저"),
        ]
    },
    {
        "enum_name": "ReadingStatus",
        "description": "독서 상태",
        "values": [
            ("PLAN_TO_READ", "읽을 예정"),
            ("READING", "읽는 중"),
            ("COMPLETE", "완독"),
        ]
    },
    {
        "enum_name": "NoteType",
        "description": "노트 유형",
        "values": [
            ("FREE", "자유 형식"),
            ("TEMPLATE", "템플릿 형식"),
        ]
    },
    {
        "enum_name": "LiteraryType",
        "description": "문학 카드 유형",
        "values": [
            ("DAILY", "오늘의 문구"),
            ("WEEKLY", "주간 문구"),
        ]
    },
    {
        "enum_name": "MailType",
        "description": "메일 유형",
        "values": [
            ("NOTICE", "공지"),
            ("PERSONAL", "개인 메일"),
            ("FEEDBACK_RESPONSE", "피드백 응답"),
        ]
    },
    {
        "enum_name": "FeedbackStatus",
        "description": "피드백 상태",
        "values": [
            ("PENDING", "대기 중"),
            ("REVIEWED", "검토됨"),
            ("RESOLVED", "해결됨"),
        ]
    },
]

def create_excel():
    wb = Workbook()

    # 스타일 정의
    header_font = Font(bold=True, size=11)
    header_fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
    header_font_white = Font(bold=True, size=11, color="FFFFFF")
    thin_border = Border(
        left=Side(style='thin'),
        right=Side(style='thin'),
        top=Side(style='thin'),
        bottom=Side(style='thin')
    )
    center_align = Alignment(horizontal='center', vertical='center')
    left_align = Alignment(horizontal='left', vertical='center')

    # 1. 테이블 목록 시트
    ws_index = wb.active
    ws_index.title = "테이블 목록"

    headers = ["No.", "테이블명", "설명"]
    for col, header in enumerate(headers, 1):
        cell = ws_index.cell(row=1, column=col, value=header)
        cell.font = header_font_white
        cell.fill = header_fill
        cell.border = thin_border
        cell.alignment = center_align

    for idx, table in enumerate(tables, 1):
        ws_index.cell(row=idx+1, column=1, value=idx).border = thin_border
        ws_index.cell(row=idx+1, column=1).alignment = center_align
        ws_index.cell(row=idx+1, column=2, value=table["table_name"]).border = thin_border
        ws_index.cell(row=idx+1, column=3, value=table["table_description"]).border = thin_border

    ws_index.column_dimensions['A'].width = 8
    ws_index.column_dimensions['B'].width = 25
    ws_index.column_dimensions['C'].width = 40

    # 2. 각 테이블별 상세 시트
    for table in tables:
        ws = wb.create_sheet(title=table["table_name"][:31])  # Excel 시트명 31자 제한

        # 테이블 정보
        ws.cell(row=1, column=1, value="테이블명").font = header_font
        ws.cell(row=1, column=2, value=table["table_name"])
        ws.cell(row=2, column=1, value="설명").font = header_font
        ws.cell(row=2, column=2, value=table["table_description"])

        # 컬럼 헤더
        col_headers = ["No.", "컬럼명", "데이터 타입", "키/제약조건", "기본값/옵션", "설명"]
        for col, header in enumerate(col_headers, 1):
            cell = ws.cell(row=4, column=col, value=header)
            cell.font = header_font_white
            cell.fill = header_fill
            cell.border = thin_border
            cell.alignment = center_align

        # 컬럼 데이터
        for idx, column in enumerate(table["columns"], 1):
            row = idx + 4
            ws.cell(row=row, column=1, value=idx).border = thin_border
            ws.cell(row=row, column=1).alignment = center_align
            for col, val in enumerate(column, 2):
                cell = ws.cell(row=row, column=col, value=val)
                cell.border = thin_border
                if col <= 4:
                    cell.alignment = center_align

        # 컬럼 너비 조정
        ws.column_dimensions['A'].width = 6
        ws.column_dimensions['B'].width = 22
        ws.column_dimensions['C'].width = 18
        ws.column_dimensions['D'].width = 18
        ws.column_dimensions['E'].width = 18
        ws.column_dimensions['F'].width = 35

    # 3. Enum 정의 시트
    ws_enum = wb.create_sheet(title="Enum 정의")

    row = 1
    for enum in enums:
        ws_enum.cell(row=row, column=1, value=enum["enum_name"]).font = Font(bold=True, size=12)
        ws_enum.cell(row=row, column=2, value=enum["description"])
        row += 1

        headers = ["값", "설명"]
        for col, header in enumerate(headers, 1):
            cell = ws_enum.cell(row=row, column=col, value=header)
            cell.font = header_font_white
            cell.fill = header_fill
            cell.border = thin_border
            cell.alignment = center_align
        row += 1

        for value in enum["values"]:
            ws_enum.cell(row=row, column=1, value=value[0]).border = thin_border
            ws_enum.cell(row=row, column=2, value=value[1]).border = thin_border
            row += 1

        row += 1  # 빈 줄

    ws_enum.column_dimensions['A'].width = 25
    ws_enum.column_dimensions['B'].width = 30

    # 4. ERD 관계 시트
    ws_rel = wb.create_sheet(title="테이블 관계")

    relationships = [
        ("account", "local_account", "1:1", "id", "계정-로컬계정 상속관계"),
        ("account", "oauth_account", "1:1", "id", "계정-OAuth계정 상속관계"),
        ("account", "user_profile", "1:1", "user_profile_id", "계정-프로필"),
        ("account", "post", "1:N", "account_id", "계정-게시글"),
        ("post", "comment", "1:N", "post_id", "게시글-댓글"),
        ("account", "user_library", "1:N", "account_id", "계정-서재"),
        ("book", "user_library", "1:N", "book_id", "도서-서재"),
        ("user_library", "flow_session", "1:N", "user_library_id", "서재-플로우세션"),
        ("flow_session", "flow_memo", "1:N", "flow_session_id", "플로우세션-메모"),
        ("user_library", "book_note", "1:1", "user_library_id", "서재-독서노트"),
        ("account", "mail", "1:N", "recipient_id", "계정-메일"),
        ("account", "feedback", "1:N", "sender_id", "계정-피드백"),
        ("book", "book_progress", "1:N", "book_id", "도서-진행상황"),
        ("account", "book_progress", "1:N", "account_id", "계정-진행상황"),
        ("book", "commit", "1:N", "book_id", "도서-커밋"),
        ("account", "commit", "1:N", "account_id", "계정-커밋"),
        ("book", "recode", "1:N", "book_id", "도서-기록"),
        ("account", "recode", "1:N", "account_id", "계정-기록"),
        ("account", "literary_card", "1:N", "created_by", "계정-문학카드"),
    ]

    rel_headers = ["No.", "부모 테이블", "자식 테이블", "관계", "참조 키", "설명"]
    for col, header in enumerate(rel_headers, 1):
        cell = ws_rel.cell(row=1, column=col, value=header)
        cell.font = header_font_white
        cell.fill = header_fill
        cell.border = thin_border
        cell.alignment = center_align

    for idx, rel in enumerate(relationships, 1):
        ws_rel.cell(row=idx+1, column=1, value=idx).border = thin_border
        ws_rel.cell(row=idx+1, column=1).alignment = center_align
        for col, val in enumerate(rel, 2):
            cell = ws_rel.cell(row=idx+1, column=col, value=val)
            cell.border = thin_border
            if col <= 4:
                cell.alignment = center_align

    ws_rel.column_dimensions['A'].width = 6
    ws_rel.column_dimensions['B'].width = 18
    ws_rel.column_dimensions['C'].width = 18
    ws_rel.column_dimensions['D'].width = 10
    ws_rel.column_dimensions['E'].width = 18
    ws_rel.column_dimensions['F'].width = 30

    # 파일 저장
    output_path = "/Users/donghyuk/subwork/zisik_edu/BackEnd/docs/database_definition.xlsx"
    wb.save(output_path)
    print(f"데이터베이스 정의서가 생성되었습니다: {output_path}")

if __name__ == "__main__":
    create_excel()