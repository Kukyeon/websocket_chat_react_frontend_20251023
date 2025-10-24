import { useState, useEffect, useRef } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState([]); // 서버에서 온 메세지들이 저장될 변수
  const [input, setInput] = useState("");
  const [nickName, setNickName] = useState(""); // 사용자가 채팅시 사용할 닉네임
  const ws = useRef(null); // WebSocket 객체를 저장할 변수
  //useRef는 컴포넌트가 리랜더링이 되더래도 초기화 되지 않는 변수로 만들어줌
  //WebSocket 인스턴스를 계속해서 저장하기 위해 useRef 를 사용
  //컴포넌트가 다시 랜더링이 되도 ws.current에 저장된 WebSocket 객체는 계속 유지됨

  const sendMessage = () => {
    if (nickName.trim() === "") {
      alert("닉네임을 입력하세요");
      return;
    }
    if (input.trim() !== "") {
      ws.current.send(`${nickName}: ${input}`); // 웹소켓에 사용자가 입력한 메세지가 전송됨
      setInput(""); // 메세지 전송 후 입력창 초기화
    } else {
      return;
    }
  };

  useEffect(() => {
    ws.current = new WebSocket("ws://localhost:8888/ws/chat");
    //웹소켓 연결을 생성

    ws.current.onopen = () => console.log("웹소켓 연결 성공!");
    // 정상적으로 웹소켓이 연결되면 -> 연결 성공

    ws.current.onmessage = (event) => {
      let newMsg = event.data; // 서버의 새로운 채팅 메세지

      newMsg = newMsg.split(":").slice(1).join(":").trim();
      // index 1 이후만 남기고 0은 잘라내기
      // 서버가 메세지를 보내오면 호출되는 메서드 -> onmessage
      // 서버가 보내온 메세지를 기존 메세지 배열에 추가
      setMessages((prevMsg) => [...prevMsg, newMsg]);
      //event.data -> 서버가 보낸 새로운 메세지 1개(가장 최근 메세지)
    };

    // 사용자가 웹브라우저를 닫거나 연결을 끊으면 호출
    ws.current.onclose = () => console.log("연결 종료!");

    ws.current.onerror = (err) => console.error("웹소켓 에러 :", err);
    // 웹 소켓 에러시 호출

    return () => ws.current.close(); // 컴포넌트가 사라질 때 웹소켓 닫기 실행
  }, []); // [] => 컴포넌트는 마운트 될때 1번만 실행

  return (
    <div className="App">
      <h2>리액트+스프링부트 웹소켓 채팅</h2>
      <input
        placeholder="닉네임 입력"
        value={nickName}
        onChange={(e) => setNickName(e.target.value)}
        style={{
          width: 600,
          padding: 10,
          marginBottom: 10,
          backgroundColor: "pink",
        }}
      />

      <div
        style={{
          border: "1px solid #ddd",
          height: 300,
          width: 600,
          padding: 10,
          overflowY: "auto",
        }}
      >
        {messages.map((msg, index) => (
          <div key={index}>{msg}</div>
        ))}
      </div>
      <input
        style={{ width: 600, padding: 10 }}
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && sendMessage()}
      />
      <button onClick={sendMessage}> 전송 </button>
    </div>
  );
}

export default App;
