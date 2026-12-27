package br.com.meloodontologia.exception;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErroResposta> tratarValidacao(MethodArgumentNotValidException ex,
                                                        HttpServletRequest request) {
        List<ErroResposta.ErroCampo> campos = ex.getBindingResult().getFieldErrors().stream()
            .map(this::mapearCampo)
            .toList();
        ErroResposta resposta = new ErroResposta(
            HttpStatus.BAD_REQUEST.value(),
            "Requisição inválida",
            "Verifique os campos informados.",
            request.getRequestURI(),
            campos
        );
        return ResponseEntity.badRequest().body(resposta);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErroResposta> tratarViolacao(ConstraintViolationException ex,
                                                       HttpServletRequest request) {
        ErroResposta resposta = new ErroResposta(
            HttpStatus.BAD_REQUEST.value(),
            "Requisição inválida",
            "Verifique os dados informados.",
            request.getRequestURI()
        );
        return ResponseEntity.badRequest().body(resposta);
    }

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<ErroResposta> tratarNaoEncontrado(RecursoNaoEncontradoException ex,
                                                             HttpServletRequest request) {
        ErroResposta resposta = new ErroResposta(
            HttpStatus.NOT_FOUND.value(),
            "Recurso não encontrado",
            ex.getMessage(),
            request.getRequestURI()
        );
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(resposta);
    }

    @ExceptionHandler(ConflitoDeHorarioException.class)
    public ResponseEntity<ErroResposta> tratarConflito(ConflitoDeHorarioException ex,
                                                       HttpServletRequest request) {
        ErroResposta resposta = new ErroResposta(
            HttpStatus.CONFLICT.value(),
            "Conflito",
            ex.getMessage(),
            request.getRequestURI()
        );
        return ResponseEntity.status(HttpStatus.CONFLICT).body(resposta);
    }

    @ExceptionHandler(RegraDeNegocioException.class)
    public ResponseEntity<ErroResposta> tratarRegraDeNegocio(RegraDeNegocioException ex,
                                                              HttpServletRequest request) {
        ErroResposta resposta = new ErroResposta(
            HttpStatus.BAD_REQUEST.value(),
            "Regra de negócio",
            ex.getMessage(),
            request.getRequestURI()
        );
        return ResponseEntity.badRequest().body(resposta);
    }

    @ExceptionHandler(AutenticacaoInvalidaException.class)
    public ResponseEntity<ErroResposta> tratarAutenticacaoInvalida(AutenticacaoInvalidaException ex,
                                                                   HttpServletRequest request) {
        ErroResposta resposta = new ErroResposta(
            HttpStatus.UNAUTHORIZED.value(),
            "Não autorizado",
            ex.getMessage(),
            request.getRequestURI()
        );
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resposta);
    }

    @ExceptionHandler(AcessoNegadoException.class)
    public ResponseEntity<ErroResposta> tratarAcessoNegado(AcessoNegadoException ex,
                                                            HttpServletRequest request) {
        ErroResposta resposta = new ErroResposta(
            HttpStatus.FORBIDDEN.value(),
            "Acesso negado",
            ex.getMessage(),
            request.getRequestURI()
        );
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(resposta);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErroResposta> tratarAcessoNegadoSpring(AccessDeniedException ex,
                                                                  HttpServletRequest request) {
        ErroResposta resposta = new ErroResposta(
            HttpStatus.FORBIDDEN.value(),
            "Acesso negado",
            "Você não tem permissão para acessar este recurso.",
            request.getRequestURI()
        );
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(resposta);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErroResposta> tratarErroGenerico(Exception ex, HttpServletRequest request) {
        // Log interno sem dados sensíveis; resposta genérica sem stack trace.
        log.error("Erro não tratado ao processar requisição: metodo={}, caminho={}",
            request.getMethod(), request.getRequestURI(), ex);
        ErroResposta resposta = new ErroResposta(
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            "Erro interno",
            "Ocorreu um erro inesperado. Tente novamente.",
            request.getRequestURI()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(resposta);
    }

    private ErroResposta.ErroCampo mapearCampo(FieldError erro) {
        String mensagem = erro.getDefaultMessage() == null ? "Valor inválido." : erro.getDefaultMessage();
        return new ErroResposta.ErroCampo(erro.getField(), mensagem);
    }
}
