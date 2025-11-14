import React, { useState } from "react";

const LayoutUpload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return alert("파일을 선택해주세요.");

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:5000/infer_single", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      console.error(err);
      alert("업로드 중 에러 발생");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>방 레이아웃 업로드</h1>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      <button onClick={handleUpload} disabled={loading}>
        {loading ? "업로드 중..." : "업로드"}
      </button>

      {response && (
        <div style={{ marginTop: 20 }}>
          <h2>응답 결과</h2>
          {response.layoutData && (
            <pre style={{ maxHeight: 400, overflow: "auto" }}>
              {JSON.stringify(response.layoutData, null, 2)}
            </pre>
          )}
          {response.id && <p>MongoDB ID: {response.id}</p>}
        </div>
      )}
    </div>
  );
};

export default LayoutUpload;
