"""
知识库管理 - 基于 Chroma 的 RAG 实现
"""

import os
import json
from pathlib import Path
from typing import List, Optional

try:
    import chromadb
    from chromadb.config import Settings
    CHROMA_AVAILABLE = True
except ImportError:
    CHROMA_AVAILABLE = False

from langchain_openai import AzureOpenAIEmbeddings


class KnowledgeBase:
    """知识库管理类"""
    
    def __init__(self, persist_directory: str = "./chroma_db"):
        self.persist_directory = persist_directory
        self.embeddings = None
        self.client = None
        self.collection = None
        
        if CHROMA_AVAILABLE:
            self._init_chroma()
    
    def _init_chroma(self):
        """初始化 Chroma 客户端"""
        try:
            self.client = chromadb.PersistentClient(path=self.persist_directory)
            self.collection = self.client.get_or_create_collection(
                name="hainan_knowledge",
                metadata={"description": "海南旅游知识库"}
            )
            
            # 初始化 Azure OpenAI Embeddings
            if os.getenv("AZURE_OPENAI_API_KEY"):
                self.embeddings = AzureOpenAIEmbeddings(
                    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT"),
                    api_key=os.getenv("AZURE_OPENAI_API_KEY"),
                    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
                )
        except Exception as e:
            print(f"Warning: Failed to initialize Chroma: {e}")
    
    def load_attractions(self, data_dir: str = "./data/attractions"):
        """加载景点数据到知识库"""
        if not self.collection:
            print("Chroma not available, skipping load")
            return
        
        data_path = Path(data_dir)
        if not data_path.exists():
            print(f"Data directory not found: {data_dir}")
            return
        
        documents = []
        ids = []
        metadatas = []
        
        for json_file in data_path.glob("*.json"):
            with open(json_file, "r", encoding="utf-8") as f:
                data = json.load(f)
                city = data.get("city", "")
                
                for attraction in data.get("attractions", []):
                    # 构建文档内容
                    doc_content = f"""
景点名称：{attraction['name']}
城市：{city}
类型：{attraction['type']}
位置：{attraction['location']}
门票：{attraction['price']}元
开放时间：{attraction['open_time']}
评分：{attraction['rating']}
简介：{attraction['description']}
标签：{', '.join(attraction.get('tags', []))}
游玩贴士：{'; '.join(attraction.get('tips', []))}
避坑提醒：{'; '.join(attraction.get('pitfalls', []))}
"""
                    documents.append(doc_content)
                    ids.append(attraction['id'])
                    metadatas.append({
                        "name": attraction['name'],
                        "city": city,
                        "type": attraction['type'],
                        "source": "attractions",
                    })
        
        if documents:
            self.collection.add(
                documents=documents,
                ids=ids,
                metadatas=metadatas,
            )
            print(f"Loaded {len(documents)} attractions to knowledge base")
    
    def load_policies(self, data_dir: str = "./data/policies"):
        """加载政策文档到知识库"""
        if not self.collection:
            print("Chroma not available, skipping load")
            return
        
        data_path = Path(data_dir)
        if not data_path.exists():
            print(f"Data directory not found: {data_dir}")
            return
        
        documents = []
        ids = []
        metadatas = []
        
        for md_file in data_path.glob("*.md"):
            with open(md_file, "r", encoding="utf-8") as f:
                content = f.read()
                
                # 按章节分割
                sections = content.split("\n## ")
                for i, section in enumerate(sections):
                    if section.strip():
                        doc_id = f"{md_file.stem}-{i}"
                        documents.append(section)
                        ids.append(doc_id)
                        metadatas.append({
                            "source": "policies",
                            "file": md_file.stem,
                        })
        
        if documents:
            self.collection.add(
                documents=documents,
                ids=ids,
                metadatas=metadatas,
            )
            print(f"Loaded {len(documents)} policy sections to knowledge base")
    
    def search(
        self,
        query: str,
        n_results: int = 5,
        filter_type: Optional[str] = None,
    ) -> List[dict]:
        """搜索相关文档"""
        if not self.collection:
            return []
        
        where = None
        if filter_type:
            where = {"source": filter_type}
        
        results = self.collection.query(
            query_texts=[query],
            n_results=n_results,
            where=where,
        )
        
        documents = []
        if results and results['documents']:
            for i, doc in enumerate(results['documents'][0]):
                documents.append({
                    "content": doc,
                    "metadata": results['metadatas'][0][i] if results['metadatas'] else {},
                    "distance": results['distances'][0][i] if results['distances'] else 0,
                })
        
        return documents
    
    def get_context(self, query: str, max_tokens: int = 2000) -> str:
        """获取查询相关的上下文"""
        results = self.search(query, n_results=3)
        
        context_parts = []
        total_length = 0
        
        for result in results:
            content = result['content']
            if total_length + len(content) > max_tokens:
                break
            context_parts.append(content)
            total_length += len(content)
        
        return "\n---\n".join(context_parts)


# 单例实例
_knowledge_base = None


def get_knowledge_base() -> KnowledgeBase:
    """获取知识库单例"""
    global _knowledge_base
    if _knowledge_base is None:
        _knowledge_base = KnowledgeBase()
    return _knowledge_base
