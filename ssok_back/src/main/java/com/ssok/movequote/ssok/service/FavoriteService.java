package com.ssok.movequote.ssok.service;

import com.ssok.movequote.ssok.domain.Favorite;
import com.ssok.movequote.ssok.domain.Partner;
import com.ssok.movequote.ssok.dto.FavoriteResponse;
import com.ssok.movequote.ssok.repository.FavoriteRepository;
import com.ssok.movequote.ssok.repository.PartnerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final PartnerRepository partnerRepository;

    /**
     * 파트너를 즐겨찾기에 추가합니다.
     */
    @Transactional
    public void addFavorite(String userId, String partnerId) {
        // 1. 파트너가 실제로 존재하는지 확인
        partnerRepository.findById(partnerId)
                .orElseThrow(() -> new NoSuchElementException("존재하지 않는 파트너입니다: " + partnerId));

        // 2. 이미 찜한 파트너인지 확인 (Repository의 unique index가 막아주지만, 서비스단에서 한번 더 체크)
        favoriteRepository.findByUserIdAndVendorId(userId, partnerId).ifPresent(f -> {
            throw new IllegalStateException("이미 즐겨찾기에 추가된 파트너입니다.");
        });

        // 3. Favorite 객체 생성 및 저장
        Favorite favorite = Favorite.builder()
                .userId(userId)
                .vendorId(partnerId)
                .favoritedAt(LocalDateTime.now())
                .build();
        favoriteRepository.save(favorite);
    }

    /**
     * 즐겨찾기에서 파트너를 제거합니다.
     */
    @Transactional
    public void removeFavorite(String userId, String partnerId) {
        // 1. 삭제할 Favorite 객체를 조회
        Favorite favorite = favoriteRepository.findByUserIdAndVendorId(userId, partnerId)
                .orElseThrow(() -> new NoSuchElementException("즐겨찾기 목록에 없는 파트너입니다."));

        // 2. 삭제
        favoriteRepository.delete(favorite);
    }

    /**
     * 현재 사용자가 찜한 모든 파트너 목록을 조회합니다.
     */
    @Transactional(readOnly = true)
    public List<FavoriteResponse> getMyFavorites(String userId) {
        // 1. 사용자가 찜한 Favorite 목록을 모두 가져옴
        List<Favorite> favorites = favoriteRepository.findAllByUserId(userId);

        // 2. Favorite 목록에서 파트너 ID만 추출
        List<String> partnerIds = favorites.stream()
                .map(Favorite::getVendorId)
                .collect(Collectors.toList());

        if (partnerIds.isEmpty()) {
            return List.of(); // 찜한 목록이 없으면 빈 리스트 반환
        }

        // 3. 파트너 ID 목록을 사용하여 파트너 정보를 한 번의 쿼리로 모두 조회
        List<Partner> partners = partnerRepository.findAllById(partnerIds);

        // 4. Partner 목록을 FavoriteResponse DTO 목록으로 변환하여 반환
        return partners.stream()
                .map(FavoriteResponse::of)
                .collect(Collectors.toList());
    }
}
