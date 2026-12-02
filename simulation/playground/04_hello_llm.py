from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

def main():
    load_dotenv()
    model = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite",timeout=30,max_retries=1)
    result = model.invoke("Tell a joke about a factory that makes robots.")
    print(result)
    print("-----")
    print(result.text)   

if __name__ == "__main__":
    main()