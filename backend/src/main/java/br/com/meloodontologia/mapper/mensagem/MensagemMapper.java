package br.com.meloodontologia.mapper.mensagem;

import br.com.meloodontologia.domain.mensagem.Mensagem;
import br.com.meloodontologia.dto.mensagem.MensagemResponse;
import org.springframework.stereotype.Component;

@Component
public class MensagemMapper {

    public MensagemResponse paraResponse(Mensagem mensagem) {
        return new MensagemResponse(
            mensagem.getId(),
            mensagem.getRemetente().name(),
            mensagem.getTexto(),
            mensagem.getEnviadaEm(),
            mensagem.getProfissional() != null ? mensagem.getProfissional().getId() : null,
            mensagem.getProfissional() != null ? mensagem.getProfissional().getNomeExibicao() : null
        );
    }
}
