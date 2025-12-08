package com.ssok.movequote.ssok.domain.embeddable; // 별도 패키지 생성 권장

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.mongodb.core.mapping.Field;

// MongoDB 도큐먼트가 아닌, 다른 도큐먼트에 내장될 클래스입니다.
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BuildingInfo {

  @Field("floor")
  private int floor; // 층수 (예: 3층)

  @Field("isElevatorAvailable")
  @com.fasterxml.jackson.annotation.JsonProperty("isElevatorAvailable")
  private boolean isElevatorAvailable; // 엘리베이터 유무

  @Field("isParkingAvailable")
  @com.fasterxml.jackson.annotation.JsonProperty("isParkingAvailable")
  private boolean isParkingAvailable; // 이사 차량 주차 가능 여부

  @Field("requiredStairsWork")
  private boolean requiredStairsWork; // 사다리차/계단 작업 필요 여부 (선택적으로 사용)
}