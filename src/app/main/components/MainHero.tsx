import Image from "next/image";
import Button from "@/components/Button";

const MainHero = () => {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#f5ebe4] flex flex-col items-center justify-center">
      {/* 중앙에 배치될 이미지 */}
      <Image
        src="/mainRoom.svg"
        alt="3D main Room"
        width={800} // 이미지 크기 조정
        height={800} // 이미지 크기 조정
        className="z-0 object-contain mt-[-100px]" // 이미지 위로 이동
      />
      
      {/* 하단 텍스트 및 버튼 영역 (절대 위치) */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-between items-end px-12">
        {/* 좌측 텍스트 */}
        <div className="max-w-md ml-57"> {/* 텍스트 오른쪽으로 이동 */}
          <h1 className="text-5xl md:text-6xl text-black font-bold">
            이사의 모든 것,<br />
            3D로 한 눈에
          </h1>
          <p className="text-black text-lg mt-4">
            3D로 가구를 배치하고, 여러 업체의 견적을 한 번에
          </p>
        </div>

        {/* 우측 버튼 */}
        <div className="flex flex-row mr-58"> {/* 버튼 가로 나열 및 왼쪽으로 이동 */}
          <Button className="mt-4 mr-4"> {/* 버튼 간 간격 추가 */}
            내 공간 만들러 가기
          </Button>
          <Button variant="secondary" className="mt-4">
            견적 요청하기
          </Button>
        </div>
      </div>
    </section>
  );
};

export default MainHero;

