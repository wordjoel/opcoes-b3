from fastapi import FastAPI, HTTPException, Depends, status, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
import uvicorn
import os
import datetime

# ============================================================
# Configuração da Aplicação FastAPI
# ============================================================

app = FastAPI(
    title="B3 Opções Pro API",
    description="API para integração com o frontend B3 Opções Pro",
    version="0.1.0"
)

# Configuração CORS - permitir origências do frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://127.0.0.1:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# Tipos e Modelos Pydantic
# ============================================================

class BriefingData(BaseModel):
    id: str = Field(..., description="Identificador único do briefing")
    titulo: str = Field(..., description="Título do briefing")
    autor: str = Field(..., description="Autor do briefing")
    genero: str = Field(..., description="Gênero da obra")
    publico: str = Field(..., description="Público-alvo")
    tom: str = Field(..., description="Tom da obra")
    referencias: List[str] = Field(default_factory=list, description="Referências bibliográficas")
    premissa: str = Field(..., description="Premissa central")
    objetivo: str = Field(..., description="Objetivo do briefing")
    capitulosEstimados: int = Field(..., description="Número estimado de capítulos")
    extensaoPretendida: int = Field(..., description="Extensão pretendida em páginas")
    restricoes: List[str] = Field(default_factory=list, description="Restrições")
    criadoEm: Optional[str] = Field(None, description="Data de criação")
    atualizadoEm: Optional[str] = Field(None, description="Data da última atualização")
    status: str = Field("rascunho", description="Status do briefing")
    isDemonstrative: Optional[bool] = Field(False, description="Indica modo demonstrativo")
    sourceLabel: Optional[str] = Field(None, description="Rótulo da origem")


class BriefingCreate(BaseModel):
    titulo: str
    autor: str
    genero: str
    publico: str
    tom: str
    referencias: List[str] = []
    premissa: str
    objetivo: str
    capitulosEstimados: int
    extensaoPretendida: int
    restricoes: List[str] = []


class BlueprintData(BaseModel):
    id: str = Field(..., description="Identificador único do blueprint")
    briefingId: str = Field(..., description="ID do briefing associado")
    conceitoCentral: str = Field(..., description="Concepto central da obra")
    teseDaObra: Optional[str] = Field(None, description="Tese da obra")
    sinopse: str = Field(..., description="Sinopse da obra")
    estruturaGeral: str = Field(..., description="Estrutura geral do trabalho")
    indice: Optional[dict] = Field(None, description="Estrutura do índice")
    capitulos: Optional[List[dict]] = Field(default_factory=list, description="Capítulos do blueprint")
    criadoEm: Optional[str] = Field(None, description="Data de criação")
    atualizadoEm: Optional[str] = Field(None, description="Data da última atualização")
    versao: int = Field(1, description="Versão do blueprint")
    isDemonstrative: Optional[bool] = Field(False, description="Indica modo demonstrativo")
    sourceLabel: Optional[str] = Field(None, description="Rótulo da origem")


class CapituloData(BaseModel):
    id: str = Field(..., description="Identificador único do capítulo")
    numeroCapitulo: int = Field(..., description="Número do capítulo")
    titulo: str = Field(..., description="Título do capítulo")
    conteudo: Optional[str] = Field(None, description="Conteúdo do capítulo")
    numeroPagina: Optional[int] = Field(None, description="Número da página inicial")
    numeroCena: Optional[int] = Field(None, description="Número da cena inicial")
    palavras: int = Field(0, description="Contagem de palavras")
    modeloIA: Optional[str] = Field(None, description="Modelo de IA utilizado")
    promptHash: Optional[str] = Field(None, description="Hash do prompt utilizado")
    fidelidadeAoBriefing: Optional[float] = Field(None, description="Grau de fidelidade ao briefing")
    status: str = Field("gerado", description="Status do capítulo")
    criadoEm: Optional[str] = Field(None, description="Data de criação")
    atualizadoEm: Optional[str] = Field(None, description="Data da última atualização")
    versao: int = Field(1, description="Versão do capítulo")


class ConteudoGerado(BaseModel):
    id: str = Field(..., description="Identificador do conteúdo gerado")
    capituloId: str = Field(..., description="ID do capítulo associado")
    titulo: str = Field(..., description="Título do conteúdo")
    conteudo: str = Field(..., description="Conteúdo gerado")
    numeroPagina: Optional[int] = Field(None, description="Número da página")
    numeroCena: Optional[int] = Field(None, description="Número da cena")
    palavras: int = Field(0, description="Contagem de palavras")
    modeloIA: str = Field("gemini-1.5-flash", description="Modelo de IA utilizado")
    promptHash: Optional[str] = Field(None, description="Hash do prompt")
    fidelidadeAoBriefing: Optional[float] = Field(None, description="Fidelidade ao briefing")
    criadoEm: Optional[str] = Field(None, description="Data de criação")


class ObraData(BaseModel):
    id: str = Field(..., description="Identificador único da obra")
    titulo: str = Field(..., description="Título da obra")
    descricao: Optional[str] = Field(None, description="Descrição da obra")
    status: str = Field("rascunho", description="Status da obra")
    criadoEm: Optional[str] = Field(None, description="Data de criação")
    atualizadoEm: Optional[str] = Field(None, description="Data da última atualização")


class VersaoConteudo(BaseModel):
    id: str = Field(..., description="Identificador da versão")
    obraId: str = Field(..., description="ID da obra associada")
    versaoNumero: int = Field(..., description="Número da versão")
    conteudoId: str = Field(..., description="ID do conteúdo")
    titulo: str = Field(..., description="Título da versão")
    status: str = Field("rascunho", description="Status da versão")
    criadoEm: Optional[str] = Field(None, description="Data de criação")
    atualizadoEm: Optional[str] = Field(None, description="Data da última atualização")


class HistoricoEditorial(BaseModel):
    id: str = Field(..., description="Identificador do histórico")
    obraId: str = Field(..., description="ID da obra associada")
    acao: str = Field(..., description="Ação realizada")
    descricao: str = Field(..., description="Descrição da ação")
    usuario: Optional[str] = Field(None, description="Usuário que realizou a ação")
    timestamp: Optional[str] = Field(None, description="Timestamp da ação")


class ProblemaRevisao(BaseModel):
    tipo: str = Field(..., description="Tipo do problema (coerencia, repeticao, contradicao, clareza, literaria, fidelidade)")
    descricao: str = Field(..., description="Descrição do problema encontrado")
    sugereencia: str = Field(..., description="Sugestão de correção")
    gravidade: str = Field("leve", description="Gravidade (leve, moderada, severa)")


class ProgressoProducao(BaseModel):
    percentual: float = Field(0, description="Progresso percentual")
    capitulosTotal: int = Field(0, description="Total de capítulos")
    capitulosConcluidos: int = Field(0, description="Capítulos concluídos")
    capitulosEmGeracao: int = Field(0, description="Capítulos em geração")
    paginasGeradas: int = Field(0, description="Páginas geradas")
    palavrasTotais: int = Field(0, description="Total de palavras")
    ultimaAtualizacao: str = Field("", description="Última atualização")
    estadoAtual: str = Field("rascunho", description="Estado atual")


class RevisaoData(BaseModel):
    id: str = Field(..., description="Identificador da revisão")
    conteudoId: str = Field(..., description="ID do conteúdo associado")
    capituloId: Optional[str] = Field(None, description="ID do capítulo associado")
    observacoes: Optional[str] = Field(None, description="Observações da revisão")
    problemas: List[ProblemaRevisao] = Field(default_factory=list, description="Problemas identificados")
    status: str = Field("pendente", description="Status da revisão")
    criadoEm: Optional[str] = Field(None, description="Data de criação")


class ApiResponse(BaseModel):
    success: bool = True
    data: Optional[object] = None
    error: Optional[str] = None
    message: Optional[str] = None
    timestamp: str = Field(default_factory=lambda: datetime.datetime.utcnow().isoformat())

# ============================================================
# Rotas da API Editorial
# ============================================================

@app.post("/api/briefing", response_model=ApiResponse, summary="Salvar briefing")
def salvar_briefing(briefing: BriefingData):
    """Salva um briefing no backend."""
    try:
        return ApiResponse(
            success=True,
            data={**briefing.model_dump(), "saved": True},
            message="Briefing salvo com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/briefing/{briefing_id}", response_model=ApiResponse, summary="Obter briefing")
def obter_briefing(briefing_id: str):
    """Obtém um briefing pelo ID."""
    try:
        return ApiResponse(
            success=True,
            data={"id": briefing_id, "titulo": "Sample Briefing", "status": "concluido"},
            message="Briefing recuperado com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/blueprint", response_model=ApiResponse, summary="Salvar blueprint")
def salvar_blueprint(blueprint: BlueprintData):
    """Salva um blueprint no backend."""
    try:
        return ApiResponse(
            success=True,
            data={**blueprint.model_dump(), "saved": True},
            message="Blueprint salvo com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/geracao/gerar-capitulo", response_model=ApiResponse, summary="Gerar capítulo via IA")
def gerar_capitulo(
    briefingId: str = Form(...),
    planoDetalhado: str = Form(...),
    modeloIA: str = Form(default="gemini-1.5-flash"),
    temperatura: float = Form(default=0.7)
):
    """Solicita a geração de um capítulo via IA."""
    try:
        return ApiResponse(
            success=True,
            data={
                "briefingId": briefingId,
                "capituloId": f"cap-{os.urandom(4).hex()[0:8]}",
                "status": "gerando",
                "modeloIA": modeloIA,
                "temperatura": temperatura
            },
            message="Requisição de geração de capítulo recebida"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/revisao/analisar", response_model=ApiResponse, summary="Analisar revisão")
def analisar_revisao(
    conteudoId: str = Form(...),
    capituloId: str = Form(...),
    observacoes: Optional[str] = Form(None)
):
    """Analisa uma revisão de conteúdo."""
    try:
        return ApiResponse(
            success=True,
            data={
                "conteudoId": conteudoId,
                "capituloId": capituloId,
                "status": "analisado",
                "problemas": []
            },
            message="Análise de revisão concluída"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/obra/listar", response_model=ApiResponse, summary="Listar obras")
def listar_obras():
    """Lista todas as obras disponíveis."""
    try:
        return ApiResponse(
            success=True,
            data=[],
            message="Lista de obras recuperada"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/obra/{obra_id}", response_model=ApiResponse, summary="Obter obra")
def obter_obra(obra_id: str):
    """Obtém os detalhes de uma obra específica."""
    try:
        return ApiResponse(
            success=True,
            data={"id": obra_id, "titulo": "Sample Obra", "status": "rascunho"},
            message="Obra recuperada com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/obra", response_model=ApiResponse, summary="Salvar obra")
def salvar_obra(obra: ObraData):
    """Salva uma nova obra ou atualiza uma existente."""
    try:
        return ApiResponse(
            success=True,
            data={**obra.model_dump(), "saved": True},
            message="Obra salva com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/obra/{obra_id}/capitulos", response_model=ApiResponse, summary="Listar capítulos")
def listar_capitulos(obra_id: str):
    """Lista todos os capítulos de uma obra."""
    try:
        return ApiResponse(
            success=True,
            data=[],
            message="Lista de capítulos recuperada"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/obra/{obra_id}/capitulo/{capitulo_id}", response_model=ApiResponse, summary="Obter capítulo")
def obter_capitulo(obra_id: str, capitulo_id: str):
    """Obtém um capítulo específico de uma obra."""
    try:
        return ApiResponse(
            success=True,
            data={"id": capitulo_id, "numeroCapitulo": 1, "titulo": "Sample Capítulo", "obraId": obra_id},
            message="Capítulo recuperado com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/obra/{obra_id}/capitulo", response_model=ApiResponse, summary="Salvar capítulo")
def salvar_capitulo(obra_id: str, capitulo: CapituloData):
    """Salva um capítulo em uma obra."""
    try:
        return ApiResponse(
            success=True,
            data={**capitulo.model_dump(), "saved": True, "obraId": obra_id},
            message="Capítulo salvo com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/obra/{obra_id}/versoes", response_model=ApiResponse, summary="Listar versões")
def listar_versoes(obra_id: str):
    """Lista todas as versões de uma obra."""
    try:
        return ApiResponse(
            success=True,
            data=[],
            message="Lista de versões recuperada"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/obra/{obra_id}/versao/{versao_id}", response_model=ApiResponse, summary="Obter versão")
def obter_versao(obra_id: str, versao_id: str):
    """Obtém uma versão específica de uma obra."""
    try:
        return ApiResponse(
            success=True,
            data={"id": versao_id, "versaoNumero": 1, "titulo": "Versão 1", "obraId": obra_id},
            message="Versão recuperada com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/obra/{obra_id}/versao", response_model=ApiResponse, summary="Salvar versão")
def salvar_versao(obra_id: str, versao: VersaoConteudo):
    """Salva uma versão do conteúdo."""
    try:
        return ApiResponse(
            success=True,
            data={**versao.model_dump(), "saved": True, "obraId": obra_id},
            message="Versão salva com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/obra/{obra_id}/historico", response_model=ApiResponse, summary="Listar histórico")
def listar_historico(obra_id: str):
    """Lista todo o histórico editorial de uma obra."""
    try:
        return ApiResponse(
            success=True,
            data=[],
            message="Histórico editorial recuperado"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/revisao/listar", response_model=ApiResponse, summary="Listar revisões")
def listar_revisoes():
    """Lista todas as revisões disponíveis."""
    try:
        return ApiResponse(
            success=True,
            data=[],
            message="Lista de revisões recuperada"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/revisao/{revisao_id}", response_model=ApiResponse, summary="Obter revisão")
def obter_revisao(revisao_id: str):
    """Obtém os detalhes de uma revisão específica."""
    try:
        return ApiResponse(
            success=True,
            data={"id": revisao_id, "status": "concluida", "problemas": []},
            message="Revisão recuperada com sucesso"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health", response_model=ApiResponse, summary="Health check")
def health():
    """Verifica a saúde da API."""
    return ApiResponse(
        success=True,
        data={"status": "healthy", "version": "0.1.0"},
        message="API operando normalmente"
    )

# ============================================================
# Entry Point
# ============================================================

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        access_log=True
    )