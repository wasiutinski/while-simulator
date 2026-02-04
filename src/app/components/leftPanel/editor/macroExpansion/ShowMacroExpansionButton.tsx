import { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { Icon } from "../../../Icon";
import { MacroExpansion } from "./MacroExpansion";


export function ShowMacroExpansionButton() {
    const { t } = useTranslation('navigationBar');
    
    const [isModalShown, setIsModalShown] = useState(false);

    const hideModal = () => setIsModalShown(false);

    return (
        <>
            <Button
                variant="outline-dark"
                size="sm"
                onClick={() => setIsModalShown(true)}
            >
                <Icon name="file-earmark-code" />  {t('openMacroExpansion')}
            </Button>
            <Modal show={isModalShown} onHide={hideModal} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{t('macroExpansionTitle')}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <MacroExpansion />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={hideModal}>
                        {t('common:closeModal')}
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );

}