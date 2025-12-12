package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.dto.LayoutResponse;
import com.ssok.movequote.ssok.dto.LayoutSaveRequest;
import com.ssok.movequote.ssok.client.FastApiClient;
import com.ssok.movequote.ssok.client.dto.FastApiLayoutInferRequest;
import com.ssok.movequote.ssok.client.dto.FastApiLayoutInferResponse;
import com.ssok.movequote.ssok.domain.Layout;
import com.ssok.movequote.ssok.repository.LayoutRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.access.AccessDeniedException;

import java.io.IOException;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LayoutService {

    private final LayoutRepository layoutRepository;
    private final FastApiClient fastApiClient;

    /**
     * 3D 배치 데이터를 저장합니다. (JSON 요청 처리)
     *
     * @param request 저장 요청 데이터
     * @param userId 현재 인증된 사용자 ID
     * @return 저장된 Layout의 응답 DTO
     */
    @Transactional
    public LayoutResponse saveLayout(LayoutSaveRequest request, String userId) {
        Layout layout = Layout.builder()
                .userId(userId)
                .name(request.getName())
                .description(request.getDescription())
                .layoutData(request.getLayoutData())
                .thumbnailImage(request.getThumbnailImage())
                .imageUrl(request.getThumbnailImage()) // thumbnailImage를 imageUrl로도 저장
                .roomLayoutId(request.getRoomLayoutId())
                .build();

        Layout savedLayout = layoutRepository.save(layout);

        return LayoutResponse.of(savedLayout);
    }

    /**
     * 파일과 레이아웃 정보를 FastAPI 서버로 보내고, MongoDB에 저장된 결과를 반환 (Flask 서버와의 연동 로직을
     * FastApiClient를 통한 FastAPI 연동으로 변경)
     * 
     * 💡 비회원 처리: userId가 null인 경우 DB에 저장하지 않고 응답만 반환
     */
    @Transactional
    public LayoutResponse uploadLayout(MultipartFile file, LayoutSaveRequest request, String userId) {

        try {
            // 1. FastAPI로 전송할 Request DTO 생성
            // 💡 비회원의 경우 userId는 null이지만 FastAPI는 정상 처리 가능
            FastApiLayoutInferRequest fastApiRequest = FastApiLayoutInferRequest.builder()
                    .userId(userId != null ? userId : "guest") // FastAPI에는 "guest"로 전달
                    .name(request.getName())
                    .description(request.getDescription())
                    .roomLayoutId(request.getRoomLayoutId())
                    .build();

            // 2. FastApiClient를 통해 FastAPI 서버 호출
            FastApiLayoutInferResponse fastApiResponse = fastApiClient.inferLayoutWithFile(
                    file.getBytes(),
                    file.getOriginalFilename(),
                    fastApiRequest
            );

            // 3. 비회원의 경우 DB 저장 없이 응답만 반환
            if (userId == null) {
                // 💡 비회원: DB에 저장하지 않고 FastAPI 응답 데이터만 반환
                return LayoutResponse.builder()
                        .id(null) // DB에 저장되지 않았으므로 ID 없음
                        .userId(null)
                        .name(request.getName())
                        .description(request.getDescription())
                        .layoutData(fastApiResponse.getLayoutData())
                        .thumbnailImage(fastApiResponse.getThumbnailImage())
                        .imageUrl(fastApiResponse.getThumbnailImage())
                        .roomLayoutId(fastApiResponse.getId())
                        .build();
            }

            // 4. 회원의 경우 DB에 저장
            Layout layout = Layout.builder()
                    .userId(userId)
                    .name(request.getName())
                    .description(request.getDescription())
                    .layoutData(fastApiResponse.getLayoutData())
                    .thumbnailImage(fastApiResponse.getThumbnailImage())
                    .imageUrl(fastApiResponse.getThumbnailImage()) // thumbnailImage를 imageUrl로도 저장
                    .roomLayoutId(fastApiResponse.getId()) // FastAPI에서 반환된 ID(MongoDB ID)를 roomLayoutId로 저장
                    .build();

            Layout saved = layoutRepository.save(layout);
            return LayoutResponse.of(saved);

        } catch (IOException e) {
            throw new RuntimeException("파일 처리 실패", e);
        } catch (Exception e) { // FastApiClient에서 발생할 수 있는 RuntimeException 포함
            throw new RuntimeException("FastAPI 서버 호출 실패 또는 처리 오류", e);
        }
    }

    /**
     * 특정 레이아웃 ID 조회 (소유자 또는 파트너만 가능)
     */
    @Transactional(readOnly = true)
    public LayoutResponse getLayout(String layoutId, com.ssok.movequote.ssok.domain.User user) {
        Layout layout = layoutRepository.findById(layoutId)
                .orElseThrow(() -> new NoSuchElementException("레이아웃을 찾을 수 없습니다: " + layoutId));

        // 소유자가 아니면서 파트너(VENDOR)도 아닌 경우 접근 거부
        if (!layout.getUserId().equals(user.getId()) && user.getRole() != com.ssok.movequote.ssok.domain.User.Role.VENDOR) {
            throw new AccessDeniedException("해당 레이아웃에 접근할 권한이 없습니다.");
        }

        return LayoutResponse.of(layout);
    }

    /**
     * 특정 사용자의 모든 레이아웃 조회
     */
    @Transactional(readOnly = true)
    public List<LayoutResponse> getMyLayouts(String userId) {
        return layoutRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(LayoutResponse::of)
                .collect(Collectors.toList());
    }

    /**
     * 레이아웃 삭제
     */
    @Transactional
    public void deleteLayout(String layoutId, String userId) {
        Layout layout = layoutRepository.findById(layoutId)
                .orElseThrow(() -> new NoSuchElementException("삭제할 레이아웃을 찾을 수 없습니다: " + layoutId));

        if (!layout.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 레이아웃을 삭제할 권한이 없습니다.");
        }

        layoutRepository.delete(layout);
    }

    /**
     * 레이아웃 수정
     */
    @Transactional
    public LayoutResponse updateLayout(String layoutId, LayoutSaveRequest request, String userId) {
        Layout existing = layoutRepository.findById(layoutId)
                .orElseThrow(() -> new NoSuchElementException("수정할 레이아웃을 찾을 수 없습니다: " + layoutId));

        if (!existing.getUserId().equals(userId)) {
            throw new AccessDeniedException("해당 레이아웃을 수정할 권한이 없습니다.");
        }

        existing.setName(request.getName());
        existing.setDescription(request.getDescription());
        existing.setLayoutData(request.getLayoutData());
        existing.setThumbnailImage(request.getThumbnailImage());
        existing.setImageUrl(request.getThumbnailImage()); // thumbnailImage를 imageUrl로도 저장
        existing.setRoomLayoutId(request.getRoomLayoutId());

        Layout updated = layoutRepository.save(existing);
        return LayoutResponse.of(updated);
    }
}
