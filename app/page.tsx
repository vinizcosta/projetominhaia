"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trash2, Plus, TrendingUp, TrendingDown, DollarSign, LogOut, Building2, AlertTriangle, CheckCircle, Calendar, Target, ChevronLeft, ChevronRight, Sparkles } from "lucide-react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts"

interface Usuario {
  id: string
  contato: string
  nomeEmpresa: string
  senha: string
}

interface Receita {
  id: string
  valor: number
  data: string
  descricao: string
}

interface Gasto {
  id: string
  valor: number
  data: string
  descricao: string
  categoria: string
}

type FiltroPeriodo = "hoje" | "semana" | "mes" | "personalizado"

interface RespostasQuiz {
  nomeEmpresa: string
  tipoNegocio: string
  empresaNova: boolean
  faturamentoMedio?: string
  objetivoPrincipal: string
}

const TIPOS_NEGOCIO = [
  "Loja Física",
  "E-commerce / Loja Online",
  "Prestação de Serviços",
  "Restaurante / Alimentação",
  "Consultoria",
  "Indústria",
  "Outro"
]

const OBJETIVOS = [
  { id: "crescer", label: "Crescer o lucro", descricao: "Aumentar a rentabilidade do negócio" },
  { id: "organizar", label: "Organizar as finanças", descricao: "Ter controle e visibilidade dos números" },
  { id: "reduzir", label: "Reduzir gastos", descricao: "Identificar e cortar despesas desnecessárias" }
]

const FATURAMENTOS = [
  "Até R$ 5.000",
  "R$ 5.000 - R$ 15.000",
  "R$ 15.000 - R$ 50.000",
  "R$ 50.000 - R$ 100.000",
  "Acima de R$ 100.000"
]

const CATEGORIAS = [
  "Aluguel",
  "Estoque",
  "Marketing",
  "Contas",
  "Salários",
  "Equipamentos",
  "Transporte",
  "Outros"
]

const CORES_CATEGORIAS: Record<string, string> = {
  "Aluguel": "#ef4444",
  "Estoque": "#f97316",
  "Marketing": "#eab308",
  "Contas": "#22c55e",
  "Salários": "#06b6d4",
  "Equipamentos": "#3b82f6",
  "Transporte": "#8b5cf6",
  "Outros": "#ec4899"
}

// Componente de Autenticação
function TelaAutenticacao({ onLogin }: { onLogin: (usuario: Usuario) => void }) {
  const [contato, setContato] = useState("")
  const [nomeEmpresa, setNomeEmpresa] = useState("")
  const [senha, setSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [erro, setErro] = useState("")
  const [tipoContato, setTipoContato] = useState<"email" | "telefone">("email")

  const validarContato = (valor: string) => {
    if (tipoContato === "email") {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)
    } else {
      return /^\d{10,11}$/.test(valor.replace(/\D/g, ""))
    }
  }

  const formatarTelefone = (valor: string) => {
    const numeros = valor.replace(/\D/g, "")
    if (numeros.length <= 10) {
      return numeros.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3")
    }
    return numeros.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
  }

  const handleCadastro = () => {
    setErro("")

    if (!contato || !nomeEmpresa || !senha) {
      setErro("Preencha todos os campos")
      return
    }

    if (!validarContato(contato)) {
      setErro(tipoContato === "email" ? "Email inválido" : "Telefone inválido")
      return
    }

    if (senha.length < 6) {
      setErro("A senha deve ter pelo menos 6 caracteres")
      return
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem")
      return
    }

    const usuarios: Usuario[] = JSON.parse(localStorage.getItem("usuarios") || "[]")
    const contatoNormalizado = tipoContato === "telefone" ? contato.replace(/\D/g, "") : contato.toLowerCase()
    
    if (usuarios.find(u => {
      const uContato = u.contato.includes("@") ? u.contato.toLowerCase() : u.contato.replace(/\D/g, "")
      return uContato === contatoNormalizado
    })) {
      setErro("Este email ou telefone já está cadastrado")
      return
    }

    const novoUsuario: Usuario = {
      id: Date.now().toString(),
      contato: tipoContato === "telefone" ? contato.replace(/\D/g, "") : contato.toLowerCase(),
      nomeEmpresa,
      senha
    }

    usuarios.push(novoUsuario)
    localStorage.setItem("usuarios", JSON.stringify(usuarios))
    onLogin(novoUsuario)
  }

  const handleLogin = () => {
    setErro("")

    if (!contato || !senha) {
      setErro("Preencha todos os campos")
      return
    }

    const usuarios: Usuario[] = JSON.parse(localStorage.getItem("usuarios") || "[]")
    const contatoNormalizado = contato.includes("@") ? contato.toLowerCase() : contato.replace(/\D/g, "")
    
    const usuario = usuarios.find(u => {
      const uContato = u.contato.includes("@") ? u.contato.toLowerCase() : u.contato.replace(/\D/g, "")
      return uContato === contatoNormalizado && u.senha === senha
    })

    if (!usuario) {
      setErro("Email/telefone ou senha incorretos")
      return
    }

    onLogin(usuario)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
            <Building2 className="h-8 w-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl text-slate-800">Controle Financeiro</CardTitle>
          <CardDescription>Gerencie as finanças da sua empresa</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="entrar" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="entrar">Entrar</TabsTrigger>
              <TabsTrigger value="cadastrar">Cadastrar</TabsTrigger>
            </TabsList>

            <TabsContent value="entrar" className="space-y-4">
              <div>
                <Label htmlFor="loginContato" className="text-slate-600">Email ou Telefone</Label>
                <Input
                  id="loginContato"
                  type="text"
                  placeholder="seu@email.com ou (11) 99999-9999"
                  value={contato}
                  onChange={(e) => setContato(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="loginSenha" className="text-slate-600">Senha</Label>
                <Input
                  id="loginSenha"
                  type="password"
                  placeholder="Digite sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="mt-1"
                />
              </div>
              {erro && <p className="text-sm text-red-500">{erro}</p>}
              <Button onClick={handleLogin} className="w-full bg-blue-600 hover:bg-blue-700">
                Entrar
              </Button>
            </TabsContent>

            <TabsContent value="cadastrar" className="space-y-4">
              <div>
                <Label className="text-slate-600">Tipo de Contato</Label>
                <div className="mt-1 flex gap-2">
                  <Button
                    type="button"
                    variant={tipoContato === "email" ? "default" : "outline"}
                    className={tipoContato === "email" ? "flex-1 bg-blue-600" : "flex-1"}
                    onClick={() => {
                      setTipoContato("email")
                      setContato("")
                    }}
                  >
                    Email
                  </Button>
                  <Button
                    type="button"
                    variant={tipoContato === "telefone" ? "default" : "outline"}
                    className={tipoContato === "telefone" ? "flex-1 bg-blue-600" : "flex-1"}
                    onClick={() => {
                      setTipoContato("telefone")
                      setContato("")
                    }}
                  >
                    Telefone
                  </Button>
                </div>
              </div>
              <div>
                <Label htmlFor="cadastroContato" className="text-slate-600">
                  {tipoContato === "email" ? "Email" : "Telefone"}
                </Label>
                <Input
                  id="cadastroContato"
                  type={tipoContato === "email" ? "email" : "tel"}
                  placeholder={tipoContato === "email" ? "seu@email.com" : "(11) 99999-9999"}
                  value={tipoContato === "telefone" ? formatarTelefone(contato) : contato}
                  onChange={(e) => setContato(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="nomeEmpresa" className="text-slate-600">Nome da Empresa</Label>
                <Input
                  id="nomeEmpresa"
                  type="text"
                  placeholder="Minha Empresa LTDA"
                  value={nomeEmpresa}
                  onChange={(e) => setNomeEmpresa(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cadastroSenha" className="text-slate-600">Senha</Label>
                <Input
                  id="cadastroSenha"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="confirmarSenha" className="text-slate-600">Confirmar Senha</Label>
                <Input
                  id="confirmarSenha"
                  type="password"
                  placeholder="Digite a senha novamente"
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  className="mt-1"
                />
              </div>
              {erro && <p className="text-sm text-red-500">{erro}</p>}
              <Button onClick={handleCadastro} className="w-full bg-green-600 hover:bg-green-700">
                Cadastrar
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

// Componente de Quiz de Onboarding
function QuizOnboarding({ usuario, onComplete }: { usuario: Usuario; onComplete: (respostas: RespostasQuiz) => void }) {
  const [etapa, setEtapa] = useState(1)
  const [nomeEmpresa, setNomeEmpresa] = useState(usuario.nomeEmpresa)
  const [tipoNegocio, setTipoNegocio] = useState("")
  const [empresaNova, setEmpresaNova] = useState<boolean | null>(null)
  const [faturamentoMedio, setFaturamentoMedio] = useState("")
  const [objetivoPrincipal, setObjetivoPrincipal] = useState("")

  const totalEtapas = empresaNova === false ? 5 : 4

  const podeAvancar = () => {
    switch (etapa) {
      case 1:
        return nomeEmpresa.trim().length > 0
      case 2:
        return tipoNegocio.length > 0
      case 3:
        return empresaNova !== null
      case 4:
        if (empresaNova === false) {
          return faturamentoMedio.length > 0
        }
        return objetivoPrincipal.length > 0
      case 5:
        return objetivoPrincipal.length > 0
      default:
        return false
    }
  }

  const avancar = () => {
    if (etapa < totalEtapas) {
      setEtapa(etapa + 1)
    } else {
      const respostas: RespostasQuiz = {
        nomeEmpresa,
        tipoNegocio,
        empresaNova: empresaNova!,
        faturamentoMedio: empresaNova === false ? faturamentoMedio : undefined,
        objetivoPrincipal
      }
      onComplete(respostas)
    }
  }

  const voltar = () => {
    if (etapa > 1) {
      setEtapa(etapa - 1)
    }
  }

  const renderEtapa = () => {
    switch (etapa) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-800">Qual o nome da sua empresa?</h2>
              <p className="mt-1 text-sm text-slate-500">Este nome aparecerá no topo do sistema</p>
            </div>
            <Input
              type="text"
              placeholder="Nome da Empresa"
              value={nomeEmpresa}
              onChange={(e) => setNomeEmpresa(e.target.value)}
              className="text-center text-lg"
              autoFocus
            />
          </div>
        )
      case 2:
        return (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-800">Qual o tipo do seu negócio?</h2>
              <p className="mt-1 text-sm text-slate-500">Selecione a opção que melhor descreve sua empresa</p>
            </div>
            <div className="grid gap-2">
              {TIPOS_NEGOCIO.map((tipo) => (
                <Button
                  key={tipo}
                  variant={tipoNegocio === tipo ? "default" : "outline"}
                  className={`w-full justify-start ${tipoNegocio === tipo ? "bg-blue-600" : ""}`}
                  onClick={() => setTipoNegocio(tipo)}
                >
                  {tipo}
                </Button>
              ))}
            </div>
          </div>
        )
      case 3:
        return (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-800">Sua empresa é nova?</h2>
              <p className="mt-1 text-sm text-slate-500">Isso nos ajuda a personalizar sua experiência</p>
            </div>
            <div className="flex gap-4">
              <Button
                variant={empresaNova === true ? "default" : "outline"}
                className={`flex-1 py-8 text-lg ${empresaNova === true ? "bg-blue-600" : ""}`}
                onClick={() => setEmpresaNova(true)}
              >
                Sim, é nova
              </Button>
              <Button
                variant={empresaNova === false ? "default" : "outline"}
                className={`flex-1 py-8 text-lg ${empresaNova === false ? "bg-blue-600" : ""}`}
                onClick={() => setEmpresaNova(false)}
              >
                Não, já existe
              </Button>
            </div>
          </div>
        )
      case 4:
        if (empresaNova === false) {
          return (
            <div className="space-y-4">
              <div className="text-center">
                <h2 className="text-xl font-semibold text-slate-800">Qual o faturamento médio mensal?</h2>
                <p className="mt-1 text-sm text-slate-500">Uma estimativa aproximada</p>
              </div>
              <div className="grid gap-2">
                {FATURAMENTOS.map((faixa) => (
                  <Button
                    key={faixa}
                    variant={faturamentoMedio === faixa ? "default" : "outline"}
                    className={`w-full justify-start ${faturamentoMedio === faixa ? "bg-blue-600" : ""}`}
                    onClick={() => setFaturamentoMedio(faixa)}
                  >
                    {faixa}
                  </Button>
                ))}
              </div>
            </div>
          )
        }
        // Se empresa é nova, vai direto para objetivos
        return (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-800">Qual seu objetivo principal?</h2>
              <p className="mt-1 text-sm text-slate-500">Vamos personalizar as dicas para você</p>
            </div>
            <div className="grid gap-3">
              {OBJETIVOS.map((obj) => (
                <Button
                  key={obj.id}
                  variant={objetivoPrincipal === obj.id ? "default" : "outline"}
                  className={`w-full flex-col items-start p-4 h-auto ${objetivoPrincipal === obj.id ? "bg-blue-600" : ""}`}
                  onClick={() => setObjetivoPrincipal(obj.id)}
                >
                  <span className="font-semibold">{obj.label}</span>
                  <span className={`text-sm ${objetivoPrincipal === obj.id ? "text-blue-100" : "text-slate-500"}`}>
                    {obj.descricao}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        )
      case 5:
        return (
          <div className="space-y-4">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-slate-800">Qual seu objetivo principal?</h2>
              <p className="mt-1 text-sm text-slate-500">Vamos personalizar as dicas para você</p>
            </div>
            <div className="grid gap-3">
              {OBJETIVOS.map((obj) => (
                <Button
                  key={obj.id}
                  variant={objetivoPrincipal === obj.id ? "default" : "outline"}
                  className={`w-full flex-col items-start p-4 h-auto ${objetivoPrincipal === obj.id ? "bg-blue-600" : ""}`}
                  onClick={() => setObjetivoPrincipal(obj.id)}
                >
                  <span className="font-semibold">{obj.label}</span>
                  <span className={`text-sm ${objetivoPrincipal === obj.id ? "text-blue-100" : "text-slate-500"}`}>
                    {obj.descricao}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <Sparkles className="h-6 w-6 text-blue-600" />
          </div>
          <CardTitle className="text-lg text-slate-700">Vamos configurar seu sistema</CardTitle>
          <CardDescription>
            Etapa {etapa} de {totalEtapas}
          </CardDescription>
          {/* Barra de progresso */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${(etapa / totalEtapas) * 100}%` }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {renderEtapa()}

          <div className="flex gap-3">
            {etapa > 1 && (
              <Button variant="outline" onClick={voltar} className="flex-1">
                <ChevronLeft className="mr-1 h-4 w-4" />
                Voltar
              </Button>
            )}
            <Button
              onClick={avancar}
              disabled={!podeAvancar()}
              className={`flex-1 bg-blue-600 hover:bg-blue-700 ${etapa === 1 ? "w-full" : ""}`}
            >
              {etapa === totalEtapas ? "Finalizar" : "Próximo"}
              {etapa < totalEtapas && <ChevronRight className="ml-1 h-4 w-4" />}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Componente Principal do Controle Financeiro
function PainelFinanceiro({ usuario, onLogout, respostasQuiz }: { usuario: Usuario; onLogout: () => void; respostasQuiz?: RespostasQuiz }) {
  const [receitas, setReceitas] = useState<Receita[]>([])
  const [gastos, setGastos] = useState<Gasto[]>([])
  
  const [receitaValor, setReceitaValor] = useState("")
  const [receitaData, setReceitaData] = useState("")
  const [receitaDescricao, setReceitaDescricao] = useState("")
  
  const [gastoValor, setGastoValor] = useState("")
  const [gastoData, setGastoData] = useState("")
  const [gastoDescricao, setGastoDescricao] = useState("")
  const [gastoCategoria, setGastoCategoria] = useState("")

  // Filtro por data
  const [filtroPeriodo, setFiltroPeriodo] = useState<FiltroPeriodo>("mes")
  const [dataInicio, setDataInicio] = useState("")
  const [dataFim, setDataFim] = useState("")

  const storageKeyReceitas = `receitas_${usuario.id}`
  const storageKeyGastos = `gastos_${usuario.id}`

  useEffect(() => {
    const receitasSalvas = localStorage.getItem(storageKeyReceitas)
    const gastosSalvos = localStorage.getItem(storageKeyGastos)
    
    if (receitasSalvas) {
      setReceitas(JSON.parse(receitasSalvas))
    }
    if (gastosSalvos) {
      setGastos(JSON.parse(gastosSalvos))
    }
  }, [storageKeyReceitas, storageKeyGastos])

  useEffect(() => {
    localStorage.setItem(storageKeyReceitas, JSON.stringify(receitas))
  }, [receitas, storageKeyReceitas])

  useEffect(() => {
    localStorage.setItem(storageKeyGastos, JSON.stringify(gastos))
  }, [gastos, storageKeyGastos])

  // Função para obter intervalo de datas baseado no filtro
  const obterIntervaloDatas = useMemo(() => {
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    
    let inicio: Date
    let fim: Date = new Date()
    fim.setHours(23, 59, 59, 999)

    switch (filtroPeriodo) {
      case "hoje":
        inicio = new Date(hoje)
        break
      case "semana":
        inicio = new Date(hoje)
        inicio.setDate(inicio.getDate() - inicio.getDay())
        break
      case "mes":
        inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
        break
      case "personalizado":
        inicio = dataInicio ? new Date(dataInicio + "T00:00:00") : new Date(0)
        fim = dataFim ? new Date(dataFim + "T23:59:59") : new Date()
        break
      default:
        inicio = new Date(0)
    }

    return { inicio, fim }
  }, [filtroPeriodo, dataInicio, dataFim])

  // Filtrar receitas e gastos pelo período
  const receitasFiltradas = useMemo(() => {
    const { inicio, fim } = obterIntervaloDatas
    return receitas.filter(r => {
      const data = new Date(r.data + "T12:00:00")
      return data >= inicio && data <= fim
    })
  }, [receitas, obterIntervaloDatas])

  const gastosFiltrados = useMemo(() => {
    const { inicio, fim } = obterIntervaloDatas
    return gastos.filter(g => {
      const data = new Date(g.data + "T12:00:00")
      return data >= inicio && data <= fim
    })
  }, [gastos, obterIntervaloDatas])

  const adicionarReceita = () => {
    if (!receitaValor || !receitaData || !receitaDescricao) return
    
    const novaReceita: Receita = {
      id: Date.now().toString(),
      valor: parseFloat(receitaValor),
      data: receitaData,
      descricao: receitaDescricao
    }
    
    setReceitas([...receitas, novaReceita])
    setReceitaValor("")
    setReceitaData("")
    setReceitaDescricao("")
  }

  const adicionarGasto = () => {
    if (!gastoValor || !gastoData || !gastoDescricao || !gastoCategoria) return
    
    const novoGasto: Gasto = {
      id: Date.now().toString(),
      valor: parseFloat(gastoValor),
      data: gastoData,
      descricao: gastoDescricao,
      categoria: gastoCategoria
    }
    
    setGastos([...gastos, novoGasto])
    setGastoValor("")
    setGastoData("")
    setGastoDescricao("")
    setGastoCategoria("")
  }

  const removerReceita = (id: string) => {
    setReceitas(receitas.filter(r => r.id !== id))
  }

  const removerGasto = (id: string) => {
    setGastos(gastos.filter(g => g.id !== id))
  }

  // Cálculos baseados nos dados filtrados
  const totalReceitas = receitasFiltradas.reduce((sum, r) => sum + r.valor, 0)
  const totalGastos = gastosFiltrados.reduce((sum, g) => sum + g.valor, 0)
  const lucro = totalReceitas - totalGastos

  // Dados para gráfico de pizza - Receitas vs Gastos
  const dadosReceitasGastos = [
    { name: "Receitas", value: totalReceitas, color: "#22c55e" },
    { name: "Gastos", value: totalGastos, color: "#ef4444" }
  ].filter(d => d.value > 0)

  // Gastos por categoria com valores
  const gastosPorCategoria = useMemo(() => {
    return CATEGORIAS.map(cat => ({
      name: cat,
      value: gastosFiltrados.filter(g => g.categoria === cat).reduce((sum, g) => sum + g.valor, 0),
      color: CORES_CATEGORIAS[cat]
    })).filter(d => d.value > 0).sort((a, b) => b.value - a.value)
  }, [gastosFiltrados])

  // Dados para gráfico de linha - Evolução ao longo do tempo
  const dadosEvolucao = useMemo(() => {
    const todasDatas = new Set<string>()
    receitasFiltradas.forEach(r => todasDatas.add(r.data))
    gastosFiltrados.forEach(g => todasDatas.add(g.data))

    const datasOrdenadas = Array.from(todasDatas).sort()

    return datasOrdenadas.map(data => {
      const receitaDia = receitasFiltradas
        .filter(r => r.data === data)
        .reduce((sum, r) => sum + r.valor, 0)
      const gastoDia = gastosFiltrados
        .filter(g => g.data === data)
        .reduce((sum, g) => sum + g.valor, 0)

      return {
        data: new Date(data + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
        dataCompleta: data,
        receitas: receitaDia,
        gastos: gastoDia
      }
    })
  }, [receitasFiltradas, gastosFiltrados])

  // Previsão financeira
  const previsao = useMemo(() => {
    const { inicio, fim } = obterIntervaloDatas
    const diasPeriodo = Math.max(1, Math.ceil((fim.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)))
    const diasNoMes = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()
    const diaAtual = new Date().getDate()
    const diasRestantes = diasNoMes - diaAtual

    const mediaDiariaReceitas = totalReceitas / diasPeriodo
    const mediaDiariaGastos = totalGastos / diasPeriodo

    const receitaPrevistaMes = mediaDiariaReceitas * diasNoMes
    const gastoPrevistaMes = mediaDiariaGastos * diasNoMes
    const lucroPrevisto = receitaPrevistaMes - gastoPrevistaMes

    return {
      mediaDiariaReceitas,
      mediaDiariaGastos,
      receitaPrevistaMes,
      gastoPrevistaMes,
      lucroPrevisto,
      diasRestantes
    }
  }, [totalReceitas, totalGastos, obterIntervaloDatas])

  const formatarMoeda = (valor: number) => {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
  }

  const formatarData = (data: string) => {
    return new Date(data + "T00:00:00").toLocaleDateString("pt-BR")
  }

  // Alertas inteligentes personalizados pelo quiz
  const alertas = useMemo(() => {
    const lista: { tipo: "sucesso" | "aviso" | "perigo"; mensagem: string }[] = []

    // Alertas baseados no objetivo do usuário
    if (respostasQuiz?.objetivoPrincipal === "crescer" && lucro > 0) {
      lista.push({
        tipo: "sucesso",
        mensagem: `Ótimo progresso! Seu lucro de ${formatarMoeda(lucro)} está alinhado com seu objetivo de crescimento`
      })
    }

    if (respostasQuiz?.objetivoPrincipal === "reduzir" && gastosPorCategoria.length > 0) {
      const maiorGasto = gastosPorCategoria[0]
      lista.push({
        tipo: "aviso",
        mensagem: `Dica para reduzir gastos: ${maiorGasto.name} é sua maior despesa (${formatarMoeda(maiorGasto.value)}). Analise se pode otimizar.`
      })
    }

    if (respostasQuiz?.objetivoPrincipal === "organizar" && totalReceitas === 0 && totalGastos === 0) {
      lista.push({
        tipo: "aviso",
        mensagem: "Comece a organizar suas finanças! Adicione suas receitas e gastos para ter visibilidade completa."
      })
    }

    if (totalGastos > totalReceitas && totalReceitas > 0) {
      lista.push({
        tipo: "perigo",
        mensagem: `Alerta de prejuízo: seus gastos excedem as receitas em ${formatarMoeda(totalGastos - totalReceitas)}`
      })
    }

    if (lucro > 0 && !respostasQuiz?.objetivoPrincipal) {
      lista.push({
        tipo: "sucesso",
        mensagem: `Parabéns! Você está com lucro de ${formatarMoeda(lucro)} no período`
      })
    }

    if (previsao.lucroPrevisto < 0 && totalReceitas > 0) {
      lista.push({
        tipo: "aviso",
        mensagem: `Atenção: a previsão indica prejuízo de ${formatarMoeda(Math.abs(previsao.lucroPrevisto))} até o fim do mês`
      })
    }

    const maiorCategoria = gastosPorCategoria[0]
    if (maiorCategoria && maiorCategoria.value > totalGastos * 0.5 && respostasQuiz?.objetivoPrincipal !== "reduzir") {
      lista.push({
        tipo: "aviso",
        mensagem: `${maiorCategoria.name} representa mais de 50% dos seus gastos (${formatarMoeda(maiorCategoria.value)})`
      })
    }

    // Dica para empresas novas
    if (respostasQuiz?.empresaNova && totalReceitas === 0) {
      lista.push({
        tipo: "aviso",
        mensagem: "Como sua empresa é nova, comece registrando todas as entradas para acompanhar seu crescimento desde o início!"
      })
    }

    return lista
  }, [totalReceitas, totalGastos, lucro, previsao.lucroPrevisto, gastosPorCategoria, respostasQuiz])

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header com nome da empresa e logout */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">
              {respostasQuiz?.nomeEmpresa || usuario.nomeEmpresa}
            </h1>
            <p className="text-sm text-slate-500">
              Controle Financeiro
              {respostasQuiz?.tipoNegocio && ` - ${respostasQuiz.tipoNegocio}`}
            </p>
          </div>
          <Button variant="outline" onClick={onLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>

        {/* Filtro por Data */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-slate-700">
              <Calendar className="h-5 w-5" />
              Filtrar por Período
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={filtroPeriodo === "hoje" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFiltroPeriodo("hoje")}
                  className={filtroPeriodo === "hoje" ? "bg-blue-600" : ""}
                >
                  Hoje
                </Button>
                <Button
                  variant={filtroPeriodo === "semana" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFiltroPeriodo("semana")}
                  className={filtroPeriodo === "semana" ? "bg-blue-600" : ""}
                >
                  Esta Semana
                </Button>
                <Button
                  variant={filtroPeriodo === "mes" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFiltroPeriodo("mes")}
                  className={filtroPeriodo === "mes" ? "bg-blue-600" : ""}
                >
                  Este Mês
                </Button>
                <Button
                  variant={filtroPeriodo === "personalizado" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFiltroPeriodo("personalizado")}
                  className={filtroPeriodo === "personalizado" ? "bg-blue-600" : ""}
                >
                  Personalizado
                </Button>
              </div>
              {filtroPeriodo === "personalizado" && (
                <div className="flex gap-2">
                  <div>
                    <Label className="text-xs text-slate-500">Data Início</Label>
                    <Input
                      type="date"
                      value={dataInicio}
                      onChange={(e) => setDataInicio(e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500">Data Fim</Label>
                    <Input
                      type="date"
                      value={dataFim}
                      onChange={(e) => setDataFim(e.target.value)}
                      className="h-9"
                    />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Alertas Inteligentes */}
        {alertas.length > 0 && (
          <div className="mb-6 space-y-2">
            {alertas.map((alerta, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 rounded-lg p-4 ${
                  alerta.tipo === "perigo"
                    ? "bg-red-50 border border-red-200"
                    : alerta.tipo === "aviso"
                    ? "bg-yellow-50 border border-yellow-200"
                    : "bg-green-50 border border-green-200"
                }`}
              >
                {alerta.tipo === "perigo" ? (
                  <AlertTriangle className="h-5 w-5 flex-shrink-0 text-red-600" />
                ) : alerta.tipo === "aviso" ? (
                  <AlertTriangle className="h-5 w-5 flex-shrink-0 text-yellow-600" />
                ) : (
                  <CheckCircle className="h-5 w-5 flex-shrink-0 text-green-600" />
                )}
                <p
                  className={`text-sm font-medium ${
                    alerta.tipo === "perigo"
                      ? "text-red-700"
                      : alerta.tipo === "aviso"
                      ? "text-yellow-700"
                      : "text-green-700"
                  }`}
                >
                  {alerta.mensagem}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Cards de Resumo */}
        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <Card className="border-green-200 bg-green-50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Total Receitas</CardTitle>
              <TrendingUp className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-700">{formatarMoeda(totalReceitas)}</p>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-red-700">Total Gastos</CardTitle>
              <TrendingDown className="h-5 w-5 text-red-600" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-700">{formatarMoeda(totalGastos)}</p>
            </CardContent>
          </Card>

          <Card className={`border-2 ${lucro >= 0 ? "border-blue-200 bg-blue-50" : "border-orange-200 bg-orange-50"}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className={`text-sm font-medium ${lucro >= 0 ? "text-blue-700" : "text-orange-700"}`}>
                {lucro >= 0 ? "Lucro" : "Prejuízo"}
              </CardTitle>
              <DollarSign className={`h-5 w-5 ${lucro >= 0 ? "text-blue-600" : "text-orange-600"}`} />
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${lucro >= 0 ? "text-blue-700" : "text-orange-700"}`}>
                {formatarMoeda(Math.abs(lucro))}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Previsão Financeira */}
        <Card className="mb-6 border-purple-200 bg-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-700">
              <Target className="h-5 w-5" />
              Previsão Financeira do Mês
            </CardTitle>
            <CardDescription className="text-purple-600">
              Baseada na média di��ria do período selecionado
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-slate-500">Média Diária Receitas</p>
                <p className="text-lg font-bold text-green-600">{formatarMoeda(previsao.mediaDiariaReceitas)}</p>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-slate-500">Média Diária Gastos</p>
                <p className="text-lg font-bold text-red-600">{formatarMoeda(previsao.mediaDiariaGastos)}</p>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-slate-500">Receita Prevista (Mês)</p>
                <p className="text-lg font-bold text-green-600">{formatarMoeda(previsao.receitaPrevistaMes)}</p>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-slate-500">Lucro Previsto (Mês)</p>
                <p className={`text-lg font-bold ${previsao.lucroPrevisto >= 0 ? "text-blue-600" : "text-orange-600"}`}>
                  {formatarMoeda(previsao.lucroPrevisto)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Gráficos */}
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-slate-700">Receitas vs Gastos</CardTitle>
            </CardHeader>
            <CardContent>
              {dadosReceitasGastos.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={dadosReceitasGastos}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {dadosReceitasGastos.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatarMoeda(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[250px] items-center justify-center text-slate-400">
                  Adicione receitas ou gastos para ver o gráfico
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-slate-700">Gastos por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              {gastosPorCategoria.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={gastosPorCategoria}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {gastosPorCategoria.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => formatarMoeda(value)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[250px] items-center justify-center text-slate-400">
                  Adicione gastos para ver o gráfico
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Gráfico de Linha - Evolução */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-slate-700">Evolução Financeira ao Longo do Tempo</CardTitle>
          </CardHeader>
          <CardContent>
            {dadosEvolucao.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dadosEvolucao}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="data" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`} />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      formatarMoeda(value),
                      name === "receitas" ? "Receitas" : "Gastos"
                    ]}
                    labelFormatter={(label) => `Data: ${label}`}
                  />
                  <Legend formatter={(value) => (value === "receitas" ? "Receitas" : "Gastos")} />
                  <Line
                    type="monotone"
                    dataKey="receitas"
                    stroke="#22c55e"
                    strokeWidth={3}
                    dot={{ fill: "#22c55e", strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="gastos"
                    stroke="#ef4444"
                    strokeWidth={3}
                    dot={{ fill: "#ef4444", strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-slate-400">
                Adicione receitas ou gastos para ver a evolução
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lista de Gastos por Categoria */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-slate-700">Detalhamento por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            {gastosPorCategoria.length > 0 ? (
              <div className="space-y-3">
                {gastosPorCategoria.map((cat) => (
                  <div key={cat.name} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-medium text-slate-700">{cat.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-800">{formatarMoeda(cat.value)}</p>
                      <p className="text-xs text-slate-500">
                        {totalGastos > 0 ? ((cat.value / totalGastos) * 100).toFixed(1) : 0}% do total
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400">
                Nenhum gasto cadastrado no período
              </div>
            )}
          </CardContent>
        </Card>

        {/* Formulários e Listas */}
        <div className="grid gap-8 md:grid-cols-2">
          {/* Seção de Receitas */}
          <Card className="border-green-200">
            <CardHeader className="bg-green-50">
              <CardTitle className="flex items-center gap-2 text-green-700">
                <TrendingUp className="h-5 w-5" />
                Receitas
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="mb-4 space-y-3">
                <div>
                  <Label htmlFor="receitaValor" className="text-slate-600">Valor (R$)</Label>
                  <Input
                    id="receitaValor"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={receitaValor}
                    onChange={(e) => setReceitaValor(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="receitaData" className="text-slate-600">Data</Label>
                  <Input
                    id="receitaData"
                    type="date"
                    value={receitaData}
                    onChange={(e) => setReceitaData(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="receitaDescricao" className="text-slate-600">Descrição</Label>
                  <Input
                    id="receitaDescricao"
                    type="text"
                    placeholder="Ex: Venda de produtos"
                    value={receitaDescricao}
                    onChange={(e) => setReceitaDescricao(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <Button 
                  onClick={adicionarReceita} 
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Adicionar Receita
                </Button>
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto">
                {receitasFiltradas.length === 0 ? (
                  <p className="text-center text-sm text-slate-400">Nenhuma receita no período</p>
                ) : (
                  receitasFiltradas.map((receita) => (
                    <div 
                      key={receita.id} 
                      className="flex items-center justify-between rounded-lg bg-green-50 p-3"
                    >
                      <div>
                        <p className="font-medium text-green-700">{formatarMoeda(receita.valor)}</p>
                        <p className="text-sm text-slate-600">{receita.descricao}</p>
                        <p className="text-xs text-slate-400">{formatarData(receita.data)}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removerReceita(receita.id)}
                        className="text-red-500 hover:bg-red-100 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Seção de Gastos */}
          <Card className="border-red-200">
            <CardHeader className="bg-red-50">
              <CardTitle className="flex items-center gap-2 text-red-700">
                <TrendingDown className="h-5 w-5" />
                Gastos
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="mb-4 space-y-3">
                <div>
                  <Label htmlFor="gastoValor" className="text-slate-600">Valor (R$)</Label>
                  <Input
                    id="gastoValor"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0,00"
                    value={gastoValor}
                    onChange={(e) => setGastoValor(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="gastoData" className="text-slate-600">Data</Label>
                  <Input
                    id="gastoData"
                    type="date"
                    value={gastoData}
                    onChange={(e) => setGastoData(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="gastoDescricao" className="text-slate-600">Descrição</Label>
                  <Input
                    id="gastoDescricao"
                    type="text"
                    placeholder="Ex: Pagamento de conta"
                    value={gastoDescricao}
                    onChange={(e) => setGastoDescricao(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="gastoCategoria" className="text-slate-600">Categoria</Label>
                  <Select value={gastoCategoria} onValueChange={setGastoCategoria}>
                    <SelectTrigger className="mt-1 w-full">
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIAS.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  onClick={adicionarGasto} 
                  className="w-full bg-red-600 hover:bg-red-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Adicionar Gasto
                </Button>
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto">
                {gastosFiltrados.length === 0 ? (
                  <p className="text-center text-sm text-slate-400">Nenhum gasto no período</p>
                ) : (
                  gastosFiltrados.map((gasto) => (
                    <div 
                      key={gasto.id} 
                      className="flex items-center justify-between rounded-lg bg-red-50 p-3"
                    >
                      <div>
                        <p className="font-medium text-red-700">{formatarMoeda(gasto.valor)}</p>
                        <p className="text-sm text-slate-600">{gasto.descricao}</p>
                        <div className="flex items-center gap-2">
                          <span 
                            className="rounded px-2 py-0.5 text-xs text-white"
                            style={{ backgroundColor: CORES_CATEGORIAS[gasto.categoria] }}
                          >
                            {gasto.categoria}
                          </span>
                          <span className="text-xs text-slate-400">{formatarData(gasto.data)}</span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removerGasto(gasto.id)}
                        className="text-red-500 hover:bg-red-100 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

// Componente Principal com gerenciamento de autenticação e quiz
export default function ControleFinanceiro() {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [mostrarQuiz, setMostrarQuiz] = useState(false)
  const [respostasQuiz, setRespostasQuiz] = useState<RespostasQuiz | null>(null)

  useEffect(() => {
    const usuarioSalvo = localStorage.getItem("usuarioLogado")
    if (usuarioSalvo) {
      const user = JSON.parse(usuarioSalvo)
      setUsuario(user)
      
      // Verificar se já completou o quiz
      const quizSalvo = localStorage.getItem(`quiz_${user.id}`)
      if (quizSalvo) {
        setRespostasQuiz(JSON.parse(quizSalvo))
      } else {
        setMostrarQuiz(true)
      }
    }
    setCarregando(false)
  }, [])

  const handleLogin = (usuario: Usuario) => {
    localStorage.setItem("usuarioLogado", JSON.stringify(usuario))
    setUsuario(usuario)
    
    // Verificar se já completou o quiz
    const quizSalvo = localStorage.getItem(`quiz_${usuario.id}`)
    if (quizSalvo) {
      setRespostasQuiz(JSON.parse(quizSalvo))
    } else {
      setMostrarQuiz(true)
    }
  }

  const handleQuizComplete = (respostas: RespostasQuiz) => {
    if (usuario) {
      localStorage.setItem(`quiz_${usuario.id}`, JSON.stringify(respostas))
      setRespostasQuiz(respostas)
      setMostrarQuiz(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("usuarioLogado")
    setUsuario(null)
    setRespostasQuiz(null)
    setMostrarQuiz(false)
  }

  if (carregando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    )
  }

  if (!usuario) {
    return <TelaAutenticacao onLogin={handleLogin} />
  }

  return (
    <>
      {mostrarQuiz && (
        <QuizOnboarding usuario={usuario} onComplete={handleQuizComplete} />
      )}
      <PainelFinanceiro usuario={usuario} onLogout={handleLogout} respostasQuiz={respostasQuiz || undefined} />
    </>
  )
}
