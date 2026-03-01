'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  AlertTriangle, 
  Vote, 
  ClipboardList, 
  MessageCircle, 
  Send, 
  FileText,
  Download,
  CheckCircle2,
  Circle,
  Clock,
  Scale,
  Building2,
  HelpCircle,
  ExternalLink,
  FileDown,
  File,
  User,
  IdCard,
  MapPin
} from 'lucide-react'

// Types
interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface ChecklistItem {
  id: string
  text: string
  category: string
  checked: boolean
}

interface ReclamacionForm {
  // Datos del reclamante
  nombre: string
  apellidos: string
  dni: string
  cargo: string // interventor o apoderado
  sindicato: string
  // Datos de representación
  representaEntidad: boolean
  nombreEntidad: string
  cifEntidad: string
  domicilioEntidad: string
  // Datos de la mesa
  numeroMesa: string
  unidadElectoral: string
  centroTrabajo: string
  provincia: string
  // Datos de la incidencia
  tipoIncidencia: string
  descripcion: string
  fechaIncidencia: string
  horaIncidencia: string
  // Reclamación previa
  reclamacionPrevia: boolean
  fechaReclamacionPrevia: string
  resolucionReclamacionPrevia: string
  // Motivos
  motivos: string[]
  // Datos adicionales
  testigos: string
  documentosAdjuntos: string
  // Contraparte
  nombreContraparte: string
  cifContraparte: string
  domicilioContraparte: string
}

// Initial checklist items
const initialChecklist: ChecklistItem[] = [
  { id: '1', text: 'Verificar que todos los miembros de la mesa están presentes', category: 'constitucion', checked: false },
  { id: '2', text: 'Comprobar que las papeletas y sobres son correctos y suficientes', category: 'constitucion', checked: false },
  { id: '3', text: 'Verificar la presencia de interventores acreditados', category: 'constitucion', checked: false },
  { id: '4', text: 'Constituir la mesa a la hora indicada (normalmente 9:00h)', category: 'constitucion', checked: false },
  { id: '5', text: 'Comprobar que las urnas están vacías antes de iniciar la votación', category: 'constitucion', checked: false },
  { id: '6', text: 'Verificar la documentación electoral (censo, actas, sobres)', category: 'constitucion', checked: false },
  { id: '7', text: 'Comprobar que el Presidente lee las papeletas en voz alta durante el escrutinio', category: 'escrutinio', checked: false },
  { id: '8', text: 'Verificar que el escrutinio es público', category: 'escrutinio', checked: false },
  { id: '9', text: 'Comprobar que se cuentan los votos nulos y en blanco correctamente', category: 'escrutinio', checked: false },
  { id: '10', text: 'Verificar que se completa el Acta Parcial (Modelo 7) correctamente', category: 'documentacion', checked: false },
  { id: '11', text: 'Comprobar que se completa el Acta Global (Modelo 8) al final', category: 'documentacion', checked: false },
  { id: '12', text: 'Verificar que se firma el Certificado de Resultados (Modelo 10)', category: 'documentacion', checked: false },
  { id: '13', text: 'Registrar cualquier incidencia en el apartado correspondiente del acta', category: 'incidencias', checked: false },
  { id: '14', text: 'Comprobar que las reclamaciones se presentan en plazo (acto o día siguiente)', category: 'incidencias', checked: false },
]

const initialReclamacionForm: ReclamacionForm = {
  nombre: '',
  apellidos: '',
  dni: '',
  cargo: 'interventor',
  sindicato: 'UGT',
  representaEntidad: false,
  nombreEntidad: '',
  cifEntidad: '',
  domicilioEntidad: '',
  numeroMesa: '',
  unidadElectoral: '',
  centroTrabajo: '',
  provincia: 'Salamanca',
  tipoIncidencia: '',
  descripcion: '',
  fechaIncidencia: '',
  horaIncidencia: '',
  reclamacionPrevia: false,
  fechaReclamacionPrevia: '',
  resolucionReclamacionPrevia: '',
  motivos: [],
  testigos: '',
  documentosAdjuntos: '',
  nombreContraparte: '',
  cifContraparte: '',
  domicilioContraparte: '',
}

const motivosList = [
  { id: 'vicios', text: 'Existencia de vicios graves que afectan a las garantías del proceso electoral y alteran su resultado' },
  { id: 'capacidad', text: 'Falta de capacidad o legitimidad de los candidatos elegidos' },
  { id: 'discordancia', text: 'Discordancia entre el acta y el desarrollo del proceso electoral' },
  { id: 'correlacion', text: 'Falta de correlación entre el número de trabajadores que figuran en el acta de elecciones y el número de representantes elegidos' },
]

export default function Home() {
  // State
  const [activeModule, setActiveModule] = useState<string>('chat')
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [checklist, setChecklist] = useState<ChecklistItem[]>(initialChecklist)
  const [reclamacionForm, setReclamacionForm] = useState<ReclamacionForm>(initialReclamacionForm)
  const [reclamacionGenerada, setReclamacionGenerada] = useState('')
  const [isGeneratingReclamacion, setIsGeneratingReclamacion] = useState(false)
  const [reclamacionDialogOpen, setReclamacionDialogOpen] = useState(false)
  const [downloadFormat, setDownloadFormat] = useState<'word' | 'pdf'>('word')
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Chat functionality
  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: Message = { role: 'user', content: inputMessage }
    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      })

      const data = await response.json()

      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
      } else {
        throw new Error(data.error || 'Error en la respuesta')
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'No se pudo procesar la consulta. Intente de nuevo.',
        variant: 'destructive'
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Generate document
  const handleGenerateReclamacion = async () => {
    if (!reclamacionForm.tipoIncidencia || !reclamacionForm.descripcion) {
      toast({
        title: 'Campos requeridos',
        description: 'Debe completar al menos el tipo de incidencia y la descripción.',
        variant: 'destructive'
      })
      return
    }

    if (!reclamacionForm.nombre || !reclamacionForm.apellidos || !reclamacionForm.dni) {
      toast({
        title: 'Datos personales requeridos',
        description: 'Debe completar nombre, apellidos y DNI.',
        variant: 'destructive'
      })
      return
    }

    setIsGeneratingReclamacion(true)

    try {
      const response = await fetch('/api/reclamacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reclamacionForm)
      })

      const data = await response.json()

      if (data.success) {
        setReclamacionGenerada(data.reclamacion)
        setReclamacionDialogOpen(true)
      } else {
        throw new Error(data.error || 'Error al generar')
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'No se pudo generar la reclamación. Intente de nuevo.',
        variant: 'destructive'
      })
    } finally {
      setIsGeneratingReclamacion(false)
    }
  }

  // Download Word document
  const handleDownloadWord = async () => {
    try {
      const response = await fetch('/api/generate-word', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reclamacionForm)
      })

      if (!response.ok) throw new Error('Error al generar documento')

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reclamacion-electoral-${reclamacionForm.apellidos.replace(/\s/g, '-')}-${new Date().toISOString().split('T')[0]}.docx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast({
        title: 'Documento descargado',
        description: 'El documento Word se ha descargado correctamente.'
      })
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'No se pudo generar el documento Word.',
        variant: 'destructive'
      })
    }
  }

  // Download PDF document
  const handleDownloadPDF = async () => {
    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reclamacionForm)
      })

      if (!response.ok) throw new Error('Error al generar PDF')

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reclamacion-electoral-${reclamacionForm.apellidos.replace(/\s/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      toast({
        title: 'PDF descargado',
        description: 'El documento PDF se ha descargado correctamente.'
      })
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: 'Error',
        description: 'No se pudo generar el PDF.',
        variant: 'destructive'
      })
    }
  }

  // Checklist toggle
  const toggleChecklistItem = (id: string) => {
    setChecklist(prev => 
      prev.map(item => 
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    )
  }

  // Handle motive checkbox
  const handleMotivoChange = (motivoId: string, checked: boolean) => {
    setReclamacionForm(prev => ({
      ...prev,
      motivos: checked 
        ? [...prev.motivos, motivoId]
        : prev.motivos.filter(m => m !== motivoId)
    }))
  }

  // Quick questions for chat
  const quickQuestions = [
    '¿Qué diferencia hay entre voto nulo y voto en blanco?',
    '¿Cómo funciona el voto por correo?',
    '¿Cuáles son los derechos del interventor?',
    '¿Qué debo hacer si hay una incidencia durante la votación?',
    '¿Cómo se realiza el escrutinio correctamente?',
  ]

  const handleQuickQuestion = (question: string) => {
    setInputMessage(question)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#E30613] to-[#b80510] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-white p-2 rounded-lg">
                <Vote className="h-10 w-10 text-[#E30613]" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                  UGT Sanidad Salamanca
                </h1>
                <p className="text-white/90 text-sm md:text-base">
                  Asistente Electoral 2026
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30 hidden sm:flex">
              <Clock className="h-3 w-3 mr-1" />
              Elecciones Sindicales
            </Badge>
          </div>
          <p className="mt-2 text-white/80 text-sm">
            Guía jurídica para interventores y apoderados
          </p>
        </div>
      </header>

      {/* Quick Access Buttons */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all hover:border-[#E30613] border-2"
            onClick={() => {
              setActiveModule('reclamacion')
              document.getElementById('main-content')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className="bg-red-100 p-2 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-[#E30613]" />
                </div>
                <div>
                  <CardTitle className="text-lg">Reportar Incidencia</CardTitle>
                  <CardDescription>Generador de escritos</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Genere reclamaciones formales para anomalías durante el proceso electoral
              </p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-all hover:border-[#E30613] border-2"
            onClick={() => {
              setActiveModule('voto')
              document.getElementById('main-content')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Vote className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Guía Voto</CardTitle>
                  <CardDescription>Nulo / Blanco</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Criterios para identificar votos nulos, en blanco y el procedimiento de escrutinio
              </p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-all hover:border-[#E30613] border-2"
            onClick={() => {
              setActiveModule('checklist')
              document.getElementById('main-content')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <ClipboardList className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Checklist Mesa</CardTitle>
                  <CardDescription>Constitución</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Lista de verificación para la correcta constitución y funcionamiento de la mesa
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div id="main-content" className="max-w-7xl mx-auto px-4 pb-8">
        <Tabs value={activeModule} onValueChange={setActiveModule} className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl mx-auto">
            <TabsTrigger value="chat" className="text-xs md:text-sm">
              <MessageCircle className="h-4 w-4 mr-1" />
              Asistente
            </TabsTrigger>
            <TabsTrigger value="reclamacion" className="text-xs md:text-sm">
              <FileText className="h-4 w-4 mr-1" />
              Reclamación
            </TabsTrigger>
            <TabsTrigger value="voto" className="text-xs md:text-sm">
              <Vote className="h-4 w-4 mr-1" />
              Voto
            </TabsTrigger>
            <TabsTrigger value="checklist" className="text-xs md:text-sm">
              <ClipboardList className="h-4 w-4 mr-1" />
              Checklist
            </TabsTrigger>
          </TabsList>

          {/* Chat Module */}
          <TabsContent value="chat" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-[#E30613]" />
                  Asistente Jurídico Electoral
                </CardTitle>
                <CardDescription>
                  Realice consultas sobre el proceso electoral, normativa y procedimientos
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Quick Questions */}
                <div className="mb-4">
                  <p className="text-sm text-muted-foreground mb-2 flex items-center gap-1">
                    <HelpCircle className="h-4 w-4" />
                    Preguntas frecuentes:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickQuestions.map((q, i) => (
                      <Button 
                        key={i} 
                        variant="outline" 
                        size="sm"
                        className="text-xs"
                        onClick={() => handleQuickQuestion(q)}
                      >
                        {q.length > 40 ? q.substring(0, 40) + '...' : q}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Messages */}
                <div className="bg-gray-50 rounded-lg p-4 h-[400px] overflow-y-auto mb-4 border">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                      <Scale className="h-12 w-12 mb-4 text-gray-300" />
                      <p className="text-lg font-medium">Asistente Electoral UGT</p>
                      <p className="text-sm max-w-md mt-2">
                        Soy su asistente jurídico para las elecciones sindicales. 
                        Puedo resolver dudas sobre el proceso electoral, normativa aplicable 
                        (TREBEP, Ley 9/1987, RD 1846/1994) y guiarle en su rol de interventor o apoderado.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {messages.map((msg, i) => (
                        <div 
                          key={i} 
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div 
                            className={`max-w-[80%] rounded-lg p-3 ${
                              msg.role === 'user' 
                                ? 'bg-[#E30613] text-white' 
                                : 'bg-white border shadow-sm'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                          </div>
                        </div>
                      ))}
                      {isLoading && (
                        <div className="flex justify-start">
                          <div className="bg-white border shadow-sm rounded-lg p-3">
                            <div className="flex items-center gap-2">
                              <div className="animate-spin h-4 w-4 border-2 border-[#E30613] border-t-transparent rounded-full" />
                              <span className="text-sm text-muted-foreground">Analizando consulta...</span>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Escriba su consulta sobre el proceso electoral..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSendMessage()
                      }
                    }}
                    className="min-h-[60px]"
                  />
                  <Button 
                    onClick={handleSendMessage} 
                    disabled={isLoading || !inputMessage.trim()}
                    className="bg-[#E30613] hover:bg-[#b80510]"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reclamacion Module - COMPLETE FORM */}
          <TabsContent value="reclamacion" className="space-y-4">
            {/* Download template button */}
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="py-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <FileDown className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="font-medium text-blue-800">Modelo genérico de reclamación</p>
                      <p className="text-sm text-blue-600">Descargue el modelo oficial para consultar o usar como referencia</p>
                    </div>
                  </div>
                  <Button 
                    asChild
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <a 
                      href="https://docs.google.com/document/d/1nbyxCY1eO71UkGRxqGlDK_oyrB84lxoX/edit?usp=sharing&ouid=102676377477516043694&rtpof=true&sd=true" 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Descargar Modelo
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-[#E30613]" />
                  Formulario de Reclamación Electoral
                </CardTitle>
                <CardDescription>
                  Complete los datos para generar un documento profesional de reclamación
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="bg-amber-50 border-amber-200">
                  <Clock className="h-4 w-4 text-amber-600" />
                  <AlertTitle className="text-amber-800">Plazo importante</AlertTitle>
                  <AlertDescription className="text-amber-700">
                    Las reclamaciones deben presentarse en el acto o dentro del día laboral siguiente ante la Mesa Electoral.
                  </AlertDescription>
                </Alert>

                {/* DATOS DEL RECLAMANTE */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2 text-[#E30613]">
                    <User className="h-5 w-5" />
                    Datos del Reclamante
                  </h3>
                  <Separator />
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="nombre">Nombre *</Label>
                      <Input 
                        id="nombre"
                        placeholder="Ej: Juan"
                        value={reclamacionForm.nombre}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, nombre: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="apellidos">Apellidos *</Label>
                      <Input 
                        id="apellidos"
                        placeholder="Ej: García López"
                        value={reclamacionForm.apellidos}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, apellidos: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dni">DNI/NIF *</Label>
                      <Input 
                        id="dni"
                        placeholder="Ej: 12345678A"
                        value={reclamacionForm.dni}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, dni: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="cargo">Cargo</Label>
                      <Select 
                        value={reclamacionForm.cargo} 
                        onValueChange={(v) => setReclamacionForm(prev => ({ ...prev, cargo: v }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccione su cargo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="interventor">Interventor</SelectItem>
                          <SelectItem value="apoderado">Apoderado</SelectItem>
                          <SelectItem value="representante">Representante electo</SelectItem>
                          <SelectItem value="candidato">Candidato</SelectItem>
                          <SelectItem value="elector">Elector</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sindicato">Sindicato</Label>
                      <Input 
                        id="sindicato"
                        value={reclamacionForm.sindicato}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, sindicato: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="representaEntidad" 
                      checked={reclamacionForm.representaEntidad}
                      onCheckedChange={(checked) => setReclamacionForm(prev => ({ ...prev, representaEntidad: checked as boolean }))}
                    />
                    <Label htmlFor="representaEntidad">Representa a una entidad/sindicato</Label>
                  </div>

                  {reclamacionForm.representaEntidad && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pl-6 border-l-2 border-gray-200">
                      <div className="space-y-2">
                        <Label htmlFor="nombreEntidad">Nombre de la entidad</Label>
                        <Input 
                          id="nombreEntidad"
                          placeholder="Ej: UGT Sanidad Salamanca"
                          value={reclamacionForm.nombreEntidad}
                          onChange={(e) => setReclamacionForm(prev => ({ ...prev, nombreEntidad: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cifEntidad">CIF</Label>
                        <Input 
                          id="cifEntidad"
                          placeholder="Ej: G28474898"
                          value={reclamacionForm.cifEntidad}
                          onChange={(e) => setReclamacionForm(prev => ({ ...prev, cifEntidad: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="domicilioEntidad">Domicilio</Label>
                        <Input 
                          id="domicilioEntidad"
                          placeholder="Ej: C/ Mayor, 1, 37001 Salamanca"
                          value={reclamacionForm.domicilioEntidad}
                          onChange={(e) => setReclamacionForm(prev => ({ ...prev, domicilioEntidad: e.target.value }))}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* DATOS DE LA MESA */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2 text-[#E30613]">
                    <Building2 className="h-5 w-5" />
                    Datos de la Mesa Electoral
                  </h3>
                  <Separator />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="numeroMesa">Número de Mesa</Label>
                      <Input 
                        id="numeroMesa"
                        placeholder="Ej: Mesa 3"
                        value={reclamacionForm.numeroMesa}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, numeroMesa: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unidadElectoral">Unidad Electoral</Label>
                      <Input 
                        id="unidadElectoral"
                        placeholder="Ej: Hospital Universitario de Salamanca"
                        value={reclamacionForm.unidadElectoral}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, unidadElectoral: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="centroTrabajo">Centro de Trabajo</Label>
                      <Input 
                        id="centroTrabajo"
                        placeholder="Ej: Centro de Salud Norte"
                        value={reclamacionForm.centroTrabajo}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, centroTrabajo: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="provincia">Provincia</Label>
                      <Input 
                        id="provincia"
                        value={reclamacionForm.provincia}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, provincia: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                {/* DATOS DE LA INCIDENCIA */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2 text-[#E30613]">
                    <AlertTriangle className="h-5 w-5" />
                    Datos de la Incidencia
                  </h3>
                  <Separator />
                  
                  <div className="space-y-2">
                    <Label htmlFor="tipoIncidencia">Tipo de Incidencia *</Label>
                    <Select 
                      value={reclamacionForm.tipoIncidencia} 
                      onValueChange={(v) => setReclamacionForm(prev => ({ ...prev, tipoIncidencia: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccione el tipo de incidencia" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="empresa_impide_votar">La empresa impide votar a un elector</SelectItem>
                        <SelectItem value="faltan_papeletas">Faltan papeletas de UGT</SelectItem>
                        <SelectItem value="problema_interventor">Problema con interventor (impedido de ejercer funciones)</SelectItem>
                        <SelectItem value="irregularidad_escrutinio">Irregularidad en el escrutinio</SelectItem>
                        <SelectItem value="voto_correo">Problema con voto por correo</SelectItem>
                        <SelectItem value="constitucion_mesa">Problema en constitución de mesa</SelectItem>
                        <SelectItem value="acceso_local">Denegación de acceso al local</SelectItem>
                        <SelectItem value="censo">Irregularidades en el censo electoral</SelectItem>
                        <SelectItem value="candidatura">Problemas con la proclamación de candidaturas</SelectItem>
                        <SelectItem value="publicidad">Falta de publicidad del proceso</SelectItem>
                        <SelectItem value="coacciones">Coacciones o presiones a electores</SelectItem>
                        <SelectItem value="otro">Otro tipo de incidencia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fechaIncidencia">Fecha de la incidencia</Label>
                      <Input 
                        id="fechaIncidencia"
                        type="date"
                        value={reclamacionForm.fechaIncidencia}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, fechaIncidencia: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="horaIncidencia">Hora aproximada</Label>
                      <Input 
                        id="horaIncidencia"
                        type="time"
                        value={reclamacionForm.horaIncidencia}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, horaIncidencia: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="descripcion">Descripción detallada de la incidencia *</Label>
                    <Textarea 
                      id="descripcion"
                      placeholder="Describa detalladamente los hechos ocurridos, indicando hora, personas involucradas, circunstancias relevantes y cualquier dato que pueda ser útil para la reclamación..."
                      className="min-h-[150px]"
                      value={reclamacionForm.descripcion}
                      onChange={(e) => setReclamacionForm(prev => ({ ...prev, descripcion: e.target.value }))}
                    />
                  </div>
                </div>

                {/* MOTIVOS */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2 text-[#E30613]">
                    <Scale className="h-5 w-5" />
                    Motivos de la Reclamación
                  </h3>
                  <Separator />
                  
                  <div className="space-y-3">
                    {motivosList.map((motivo) => (
                      <div key={motivo.id} className="flex items-start space-x-3">
                        <Checkbox 
                          id={motivo.id}
                          checked={reclamacionForm.motivos.includes(motivo.id)}
                          onCheckedChange={(checked) => handleMotivoChange(motivo.id, checked as boolean)}
                        />
                        <Label htmlFor={motivo.id} className="text-sm cursor-pointer">
                          {motivo.text}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RECLAMACIÓN PREVIA */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2 text-[#E30613]">
                    <File className="h-5 w-5" />
                    Reclamación Previa
                  </h3>
                  <Separator />
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="reclamacionPrevia" 
                      checked={reclamacionForm.reclamacionPrevia}
                      onCheckedChange={(checked) => setReclamacionForm(prev => ({ ...prev, reclamacionPrevia: checked as boolean }))}
                    />
                    <Label htmlFor="reclamacionPrevia">He presentado reclamación previa ante la Mesa Electoral</Label>
                  </div>

                  {reclamacionForm.reclamacionPrevia && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6 border-l-2 border-gray-200">
                      <div className="space-y-2">
                        <Label htmlFor="fechaReclamacionPrevia">Fecha de la reclamación previa</Label>
                        <Input 
                          id="fechaReclamacionPrevia"
                          type="date"
                          value={reclamacionForm.fechaReclamacionPrevia}
                          onChange={(e) => setReclamacionForm(prev => ({ ...prev, fechaReclamacionPrevia: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="resolucionReclamacionPrevia">Resolución de la Mesa</Label>
                        <Select 
                          value={reclamacionForm.resolucionReclamacionPrevia} 
                          onValueChange={(v) => setReclamacionForm(prev => ({ ...prev, resolucionReclamacionPrevia: v }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="estimada">Estimada (favorable)</SelectItem>
                            <SelectItem value="desestimada">Desestimada</SelectItem>
                            <SelectItem value="sin_resolucion">Sin resolución</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>

                {/* DATOS ADICIONALES */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg flex items-center gap-2 text-[#E30613]">
                    <IdCard className="h-5 w-5" />
                    Datos Adicionales (Opcionales)
                  </h3>
                  <Separator />
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="nombreContraparte">Nombre de la contraparte</Label>
                      <Input 
                        id="nombreContraparte"
                        placeholder="Ej: Empresa XYZ / Sindicato ABC"
                        value={reclamacionForm.nombreContraparte}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, nombreContraparte: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cifContraparte">CIF/NIF Contraparte</Label>
                      <Input 
                        id="cifContraparte"
                        placeholder="Ej: A12345678"
                        value={reclamacionForm.cifContraparte}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, cifContraparte: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="domicilioContraparte">Domicilio Contraparte</Label>
                      <Input 
                        id="domicilioContraparte"
                        placeholder="Ej: C/ Principal, 10"
                        value={reclamacionForm.domicilioContraparte}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, domicilioContraparte: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="testigos">Testigos (nombre y DNI)</Label>
                      <Textarea 
                        id="testigos"
                        placeholder="Ej: María García Pérez - 87654321B"
                        className="min-h-[80px]"
                        value={reclamacionForm.testigos}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, testigos: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="documentosAdjuntos">Documentos que se adjuntan</Label>
                      <Textarea 
                        id="documentosAdjuntos"
                        placeholder="Ej: Fotografías, acta de la mesa, etc."
                        className="min-h-[80px]"
                        value={reclamacionForm.documentosAdjuntos}
                        onChange={(e) => setReclamacionForm(prev => ({ ...prev, documentosAdjuntos: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                {/* BUTTONS */}
                <div className="flex flex-wrap gap-3 pt-4">
                  <Button 
                    onClick={handleGenerateReclamacion}
                    disabled={isGeneratingReclamacion || !reclamacionForm.tipoIncidencia || !reclamacionForm.descripcion || !reclamacionForm.nombre || !reclamacionForm.dni}
                    className="bg-[#E30613] hover:bg-[#b80510]"
                  >
                    {isGeneratingReclamacion ? (
                      <>
                        <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                        Generando...
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4 mr-2" />
                        Generar Reclamación
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setReclamacionForm(initialReclamacionForm)}
                  >
                    Limpiar Formulario
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Voto Module */}
          <TabsContent value="voto" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Voto Nulo */}
              <Card className="border-red-200">
                <CardHeader className="bg-red-50">
                  <CardTitle className="flex items-center gap-2 text-red-800">
                    <Circle className="h-5 w-5 fill-red-500 text-red-500" />
                    Voto Nulo
                  </CardTitle>
                  <CardDescription className="text-red-600">
                    Criterios para identificar votos nulos
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-sm text-muted-foreground mb-4">
                    El voto será considerado nulo cuando concurra alguna de las siguientes circunstancias:
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-2">
                      <Badge variant="destructive" className="mt-0.5">1</Badge>
                      <div>
                        <p className="font-medium">Papeleta con tachaduras o alteraciones</p>
                        <p className="text-sm text-muted-foreground">Cualquier marca que impida identificar claramente la intención de voto</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <Badge variant="destructive" className="mt-0.5">2</Badge>
                      <div>
                        <p className="font-medium">Sobre con dos o más papeletas de distintas candidaturas</p>
                        <p className="text-sm text-muted-foreground">No se contabilizará ninguno de los votos</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <Badge variant="destructive" className="mt-0.5">3</Badge>
                      <div>
                        <p className="font-medium">Papeleta no oficial</p>
                        <p className="text-sm text-muted-foreground">Papeletas no autorizadas o fotocopias</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <Badge variant="destructive" className="mt-0.5">4</Badge>
                      <div>
                        <p className="font-medium">Sobre que contiene objetos o documentos ajenos</p>
                        <p className="text-sm text-muted-foreground">Cualquier elemento no permitido dentro del sobre</p>
                      </div>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Voto en Blanco */}
              <Card className="border-gray-200">
                <CardHeader className="bg-gray-50">
                  <CardTitle className="flex items-center gap-2 text-gray-700">
                    <Circle className="h-5 w-5 text-gray-400" />
                    Voto en Blanco
                  </CardTitle>
                  <CardDescription className="text-gray-500">
                    Criterios para identificar votos en blanco
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-sm text-muted-foreground mb-4">
                    El voto será considerado en blanco en los siguientes casos:
                  </p>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-2">
                      <Badge variant="secondary" className="mt-0.5">1</Badge>
                      <div>
                        <p className="font-medium">Sobre vacío</p>
                        <p className="text-sm text-muted-foreground">El sobre se entrega sin ninguna papeleta en su interior</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2">
                      <Badge variant="secondary" className="mt-0.5">2</Badge>
                      <div>
                        <p className="font-medium">Papeleta sin marca de votar</p>
                        <p className="text-sm text-muted-foreground">Papeleta oficial que no tiene señalada ninguna candidatura</p>
                      </div>
                    </li>
                  </ul>
                  
                  <Separator className="my-4" />
                  
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800 font-medium">Importante</p>
                    <p className="text-sm text-blue-700 mt-1">
                      Los votos en blanco SÍ se contabilizan para determinar el total de votos válidos 
                      y afectan al cálculo de porcentajes y asignación de representantes.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Escrutinio */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Vote className="h-5 w-5 text-[#E30613]" />
                  Procedimiento de Escrutinio
                </CardTitle>
                <CardDescription>
                  Normas para la correcta realización del escrutinio público
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      Normas fundamentales
                    </h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-[#E30613] font-bold">•</span>
                        El escrutinio es PÚBLICO y debe realizarse inmediatamente después de finalizar la votación
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#E30613] font-bold">•</span>
                        El Presidente debe leer CADA PAPELETA EN VOZ ALTA
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#E30613] font-bold">•</span>
                        Los interventores pueden formular reclamaciones durante el proceso
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#E30613] font-bold">•</span>
                        Las decisiones del Presidente pueden ser recurridas
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-medium flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                      Documentar incidencias
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Si detecta cualquier irregularidad durante el escrutinio:
                    </p>
                    <ol className="space-y-2 text-sm text-muted-foreground list-decimal list-inside">
                      <li>Formule la reclamación verbalmente de inmediato</li>
                      <li>Solicite que conste en el acta de escrutinio</li>
                      <li>Utilice el módulo de reclamaciones de esta app</li>
                      <li>Presente el escrito formal en plazo</li>
                    </ol>
                  </div>
                </div>

                {/* Voto por Correo */}
                <Separator className="my-4" />
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <h4 className="font-medium text-purple-800 flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Voto por Correo - Normativa Especial
                  </h4>
                  <div className="mt-3 space-y-2 text-sm text-purple-700">
                    <p><strong>Solicitud previa:</strong> El elector debió solicitar el voto por correo con antelación.</p>
                    <p><strong>Voto presencial ANULA el de correo:</strong> Si un elector que solicitó voto por correo acude a votar presencialmente, su voto por correo debe ser DESTRUIDO SIN ABRIR.</p>
                    <p><strong>Verificación:</strong> El Presidente comprobará si el elector figura en la lista de votantes por correo.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Checklist Module */}
          <TabsContent value="checklist" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-[#E30613]" />
                  Checklist de Constitución de Mesa
                </CardTitle>
                <CardDescription>
                  Lista de verificación para interventores y apoderados de UGT
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Progreso: {checklist.filter(i => i.checked).length} de {checklist.length} completados
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setChecklist(prev => prev.map(i => ({ ...i, checked: true })))}
                    >
                      Marcar todos
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setChecklist(initialChecklist)}
                    >
                      Reiniciar
                    </Button>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
                  <div 
                    className="bg-[#E30613] h-2 rounded-full transition-all"
                    style={{ width: `${(checklist.filter(i => i.checked).length / checklist.length) * 100}%` }}
                  />
                </div>

                {/* Constitution Category */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium flex items-center gap-2 mb-3">
                      <ClipboardList className="h-4 w-4 text-[#E30613]" />
                      Constitución de la Mesa
                    </h3>
                    <div className="space-y-2">
                      {checklist.filter(i => i.category === 'constitucion').map(item => (
                        <div 
                          key={item.id}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => toggleChecklistItem(item.id)}
                        >
                          <Checkbox 
                            id={item.id} 
                            checked={item.checked}
                            onCheckedChange={() => toggleChecklistItem(item.id)}
                          />
                          <label 
                            htmlFor={item.id}
                            className={`text-sm cursor-pointer ${item.checked ? 'line-through text-muted-foreground' : ''}`}
                          >
                            {item.text}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Escrutinio Category */}
                  <div>
                    <h3 className="font-medium flex items-center gap-2 mb-3">
                      <Vote className="h-4 w-4 text-blue-600" />
                      Escrutinio
                    </h3>
                    <div className="space-y-2">
                      {checklist.filter(i => i.category === 'escrutinio').map(item => (
                        <div 
                          key={item.id}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => toggleChecklistItem(item.id)}
                        >
                          <Checkbox 
                            id={item.id} 
                            checked={item.checked}
                            onCheckedChange={() => toggleChecklistItem(item.id)}
                          />
                          <label 
                            htmlFor={item.id}
                            className={`text-sm cursor-pointer ${item.checked ? 'line-through text-muted-foreground' : ''}`}
                          >
                            {item.text}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Documentacion Category */}
                  <div>
                    <h3 className="font-medium flex items-center gap-2 mb-3">
                      <FileText className="h-4 w-4 text-green-600" />
                      Documentación (Modelos Oficiales)
                    </h3>
                    <div className="space-y-2">
                      {checklist.filter(i => i.category === 'documentacion').map(item => (
                        <div 
                          key={item.id}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => toggleChecklistItem(item.id)}
                        >
                          <Checkbox 
                            id={item.id} 
                            checked={item.checked}
                            onCheckedChange={() => toggleChecklistItem(item.id)}
                          />
                          <label 
                            htmlFor={item.id}
                            className={`text-sm cursor-pointer ${item.checked ? 'line-through text-muted-foreground' : ''}`}
                          >
                            {item.text}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Incidencias Category */}
                  <div>
                    <h3 className="font-medium flex items-center gap-2 mb-3">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                      Gestión de Incidencias
                    </h3>
                    <div className="space-y-2">
                      {checklist.filter(i => i.category === 'incidencias').map(item => (
                        <div 
                          key={item.id}
                          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => toggleChecklistItem(item.id)}
                        >
                          <Checkbox 
                            id={item.id} 
                            checked={item.checked}
                            onCheckedChange={() => toggleChecklistItem(item.id)}
                          />
                          <label 
                            htmlFor={item.id}
                            className={`text-sm cursor-pointer ${item.checked ? 'line-through text-muted-foreground' : ''}`}
                          >
                            {item.text}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Info boxes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <Alert>
                    <IdCard className="h-4 w-4" />
                    <AlertTitle>Interventor</AlertTitle>
                    <AlertDescription>
                      Tiene voz pero no voto. Puede formular reclamaciones y solicitar que consten en acta.
                    </AlertDescription>
                  </Alert>
                  <Alert>
                    <Scale className="h-4 w-4" />
                    <AlertTitle>Apoderado</AlertTitle>
                    <AlertDescription>
                      Tiene libertad de acceso a todos los locales de la unidad electoral para supervisar el proceso.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </TabsContent>


        </Tabs>
      </div>

      {/* Reclamacion Dialog */}
      <Dialog open={reclamacionDialogOpen} onOpenChange={setReclamacionDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#E30613]" />
              Documento de Reclamación Generado
            </DialogTitle>
            <DialogDescription>
              Seleccione el formato de descarga
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            {/* Download buttons */}
            <div className="flex flex-wrap gap-3 mb-6">
              <Button onClick={handleDownloadWord} className="bg-blue-600 hover:bg-blue-700">
                <File className="h-4 w-4 mr-2" />
                Descargar Word (.docx)
              </Button>
              <Button onClick={handleDownloadPDF} className="bg-red-600 hover:bg-red-700">
                <FileDown className="h-4 w-4 mr-2" />
                Descargar PDF
              </Button>
              <Button 
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(reclamacionGenerada)
                  toast({
                    title: 'Copiado',
                    description: 'El texto se ha copiado al portapapeles.'
                  })
                }}
              >
                Copiar texto
              </Button>
            </div>

            {/* Preview */}
            <div className="bg-gray-50 p-4 rounded-lg border font-mono text-sm whitespace-pre-wrap max-h-[400px] overflow-y-auto">
              {reclamacionGenerada}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-400">
            UGT Sanidad Salamanca - Asistente Electoral 2026
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Herramienta de apoyo jurídico para interventores y apoderados. 
            Basado en TREBEP, Ley 9/1987 y RD 1846/1994.
          </p>
        </div>
      </footer>
    </div>
  )
}
