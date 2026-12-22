package br.com.meloodontologia.exception;

public class ConflitoDeHorarioException extends RuntimeException {

    public ConflitoDeHorarioException(String mensagem) {
        super(mensagem);
    }
}
