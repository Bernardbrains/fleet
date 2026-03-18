import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { VideoEventService } from '../service/video-event.service';
import { IVideoEvent } from '../video-event.model';

import { VideoEventFormGroup, VideoEventFormService } from './video-event-form.service';

@Component({
  selector: 'jhi-video-event-update',
  templateUrl: './video-event-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class VideoEventUpdate implements OnInit {
  readonly isSaving = signal(false);
  videoEvent: IVideoEvent | null = null;

  protected videoEventService = inject(VideoEventService);
  protected videoEventFormService = inject(VideoEventFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: VideoEventFormGroup = this.videoEventFormService.createVideoEventFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ videoEvent }) => {
      this.videoEvent = videoEvent;
      if (videoEvent) {
        this.updateForm(videoEvent);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const videoEvent = this.videoEventFormService.getVideoEvent(this.editForm);
    if (videoEvent.id === null) {
      this.subscribeToSaveResponse(this.videoEventService.create(videoEvent));
    } else {
      this.subscribeToSaveResponse(this.videoEventService.update(videoEvent));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IVideoEvent | null>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving.set(false);
  }

  protected updateForm(videoEvent: IVideoEvent): void {
    this.videoEvent = videoEvent;
    this.videoEventFormService.resetForm(this.editForm, videoEvent);
  }
}
