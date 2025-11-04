// src/main/java/com/ssok/movequote.ssok.repository/FavoriteRepository.java

package com.ssok.movequote.ssok.repository;

import com.ssok.movequote.ssok.domain.Favorite;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends MongoRepository<Favorite, String> {

  /**
   * 특정 고객이 찜한 모든 파트너 목록을 조회합니다.
   */
  List<Favorite> findAllByUserId(String userId);

  /**
   * 특정 고객이 특정 파트너를 찜했는지 확인합니다. (중복 찜 방지 또는 찜 취소 시 사용)
   */
  Optional<Favorite> findByUserIdAndVendorId(String userId, String vendorId);
}